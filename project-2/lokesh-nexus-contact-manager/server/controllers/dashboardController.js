const Contact = require('../models/Contact');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * @desc Aggregate dashboard statistics for the authenticated user
 * @route GET /api/dashboard/stats
 * @access Private
 */
const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const baseFilter = { userId, deletedAt: null };

    const [
      totalContacts,
      favorites,
      archived,
      personal,
      professional,
      business,
      family,
      friends,
      client,
      other,
      addedThisMonth,
      recentlyAdded,
      companyAgg,
    ] = await Promise.all([
      Contact.countDocuments(baseFilter),
      Contact.countDocuments({ ...baseFilter, favorite: true }),
      Contact.countDocuments({ ...baseFilter, archived: true }),
      Contact.countDocuments({ ...baseFilter, category: 'Personal' }),
      Contact.countDocuments({ ...baseFilter, category: 'Professional' }),
      Contact.countDocuments({ ...baseFilter, category: 'Business' }),
      Contact.countDocuments({ ...baseFilter, category: 'Family' }),
      Contact.countDocuments({ ...baseFilter, category: 'Friends' }),
      Contact.countDocuments({ ...baseFilter, category: 'Client' }),
      Contact.countDocuments({ ...baseFilter, category: 'Other' }),
      Contact.countDocuments({ ...baseFilter, createdAt: { $gte: startOfMonth } }),
      Contact.find(baseFilter).sort({ createdAt: -1 }).limit(5),
      Contact.aggregate([
        { $match: { ...baseFilter, company: { $nin: [null, ''] } } },
        { $group: { _id: '$company' } },
        { $count: 'companyCount' },
      ]),
    ]);

    const companyCount = companyAgg[0]?.companyCount || 0;

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Dashboard statistics retrieved successfully',
      data: {
        totalContacts,
        favorites,
        archived,
        personal,
        professional,
        business,
        family,
        friends,
        client,
        other,
        companyCount,
        addedThisMonth,
        recentlyAdded,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
