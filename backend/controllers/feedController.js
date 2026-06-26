const Activity = require('../models/Activity');

// @desc    Get the latest 10 activity feed items (public)
// @route   GET /api/feed
// @access  Public
const getFeed = async (req, res) => {
  try {
    const feedItems = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(10);
      
    return res.status(200).json(feedItems);
  } catch (error) {
    console.error('Error fetching activity feed:', error.message);
    return res.status(500).json({ error: 'Server error while fetching activity feed' });
  }
};

module.exports = {
  getFeed,
};
