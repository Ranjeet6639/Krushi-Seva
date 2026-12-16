import { Router } from "express";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Crop } from "../models/Crop.js";
import { Offer } from "../models/Offer.js";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { buildPagination, parsePagination } from "../utils/pagination.js";
import { isRealMobile } from "../utils/userHelpers.js";
import { logger } from "../utils/logger.js";

/*
  ADMIN API (read-only).
  Every route needs a valid login AND role "admin". The role comes from the
  database (requireAuth), so it cannot be faked from the browser.

  Privacy: users are read with an explicit allow-list of fields. Password
  hashes, reset tokens, token versions and Firebase IDs are never selected, so
  they can't leak even if someone adds a new secret field to the model later.
*/
const router = Router();
router.use(requireAuth, requireRole("admin"));

const USER_FIELDS =
  "userCode role name gender dob mobile email state district address pincode " +
  "phoneVerifiedAt hasPassword profile createdAt updatedAt";

const PEOPLE = ["farmer", "trader"]; // admins are not listed

// "RC123456789" -> "*******6789" (government ID numbers are shown masked)
function maskId(value) {
  const s = String(value || "").trim();
  if (!s) return "";
  return s.length <= 4 ? "****" : "*".repeat(s.length - 4) + s.slice(-4);
}

// search text is data, not a pattern: escape it so "a.*" can't become a slow/odd regex
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function searchRegex(query) {
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 50) : "";
  return q ? new RegExp(escapeRegex(q), "i") : null;
}

function oneOf(value, allowed) {
  return typeof value === "string" && allowed.includes(value) ? value : null;
}

function toAdminUser(u) {
  return {
    id: u._id,
    userCode: u.userCode || "",
    role: u.role,
    name: u.name || "",
    gender: u.gender || "",
    dob: u.dob || "",
    email: u.email || "",
    mobile: isRealMobile(u.mobile) ? u.mobile : "",
    mobileVerified: Boolean(u.phoneVerifiedAt),
    state: u.state || "",
    district: u.district || "",
    address: u.address || "",
    pincode: u.pincode || "",
    village: u.profile?.village || "",
    taluka: u.profile?.taluka || "",
    rationCard: maskId(u.profile?.ration),
    signupMethod: u.hasPassword === false ? "Social login" : "Email & password",
    joinedAt: u.createdAt,
    updatedAt: u.updatedAt
  };
}

// GET /api/admin/stats — numbers for the overview cards
router.get("/stats", async (_req, res, next) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      farmers, traders, newUsers,
      cropsActive, cropsSold,
      offersPending, offersAccepted, offersRejected
    ] = await Promise.all([
      User.countDocuments({ role: "farmer" }),
      User.countDocuments({ role: "trader" }),
      User.countDocuments({ role: { $in: PEOPLE }, createdAt: { $gte: weekAgo } }),
      Crop.countDocuments({ status: "Active" }),
      Crop.countDocuments({ status: "Sold" }),
      Offer.countDocuments({ status: "Pending" }),
      Offer.countDocuments({ status: "Accepted" }),
      Offer.countDocuments({ status: "Rejected" })
    ]);

    res.json({
      users: { farmers, traders, total: farmers + traders, newThisWeek: newUsers },
      crops: { active: cropsActive, sold: cropsSold, total: cropsActive + cropsSold },
      offers: {
        pending: offersPending,
        accepted: offersAccepted,
        rejected: offersRejected,
        total: offersPending + offersAccepted + offersRejected
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users?role=farmer|trader&q=text&page=1&limit=20
router.get("/users", async (req, res, next) => {
  try {
    const paging = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
    const filter = { role: { $in: PEOPLE } };

    const role = oneOf(req.query.role, PEOPLE);
    if (role) filter.role = role;

    const rx = searchRegex(req.query);
    if (rx) {
      filter.$or = [
        { name: rx }, { email: rx }, { mobile: rx },
        { userCode: rx }, { district: rx }, { state: rx }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).select(USER_FIELDS)
        .sort({ createdAt: -1, _id: -1 }).skip(paging.skip).limit(paging.limit).lean(),
      User.countDocuments(filter)
    ]);

    res.json({ users: users.map(toAdminUser), pagination: buildPagination(paging, total) });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users/:id — one user's full details + their crops / offers
router.get("/users/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const user = await User.findById(req.params.id).select(USER_FIELDS).lean();
    if (!user || !PEOPLE.includes(user.role)) {
      return res.status(404).json({ message: "User not found" });
    }

    let crops = [];
    let offers = [];

    if (user.role === "farmer") {
      [crops, offers] = await Promise.all([
        Crop.find({ farmerId: user.userCode }).sort({ createdAt: -1 }).limit(100).lean(),
        Offer.find({ farmerId: user.userCode }).sort({ createdAt: -1 }).limit(100).lean()
      ]);
    } else {
      offers = await Offer.find({ traderId: String(user._id) })
        .sort({ createdAt: -1 }).limit(100).lean();
    }

    // audit trail: who opened whose profile (visible in Render logs)
    logger.info("Admin viewed user", { admin: req.user.userCode, target: user.userCode });

    res.json({ user: toAdminUser(user), crops, offers });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/crops?status=Active|Sold&q=text
router.get("/crops", async (req, res, next) => {
  try {
    const paging = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
    const filter = {};

    const status = oneOf(req.query.status, ["Active", "Sold"]);
    if (status) filter.status = status;

    const rx = searchRegex(req.query);
    if (rx) filter.$or = [{ name: rx }, { farmerName: rx }, { farmerId: rx }, { category: rx }];

    const [crops, total] = await Promise.all([
      Crop.find(filter).sort({ createdAt: -1, _id: -1 }).skip(paging.skip).limit(paging.limit).lean(),
      Crop.countDocuments(filter)
    ]);

    res.json({ crops, pagination: buildPagination(paging, total) });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/offers?status=Pending|Accepted|Rejected&q=text
router.get("/offers", async (req, res, next) => {
  try {
    const paging = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
    const filter = {};

    const status = oneOf(req.query.status, ["Pending", "Accepted", "Rejected"]);
    if (status) filter.status = status;

    const rx = searchRegex(req.query);
    if (rx) {
      filter.$or = [
        { cropName: rx }, { traderName: rx }, { farmerName: rx },
        { traderCode: rx }, { farmerId: rx }
      ];
    }

    const [offers, total] = await Promise.all([
      Offer.find(filter).sort({ createdAt: -1, _id: -1 }).skip(paging.skip).limit(paging.limit).lean(),
      Offer.countDocuments(filter)
    ]);

    res.json({ offers, pagination: buildPagination(paging, total) });
  } catch (err) {
    next(err);
  }
});

export default router;
