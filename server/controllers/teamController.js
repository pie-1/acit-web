const TeamMember = require('../models/TeamMember');

const ROLE_HIERARCHY = {
  'President': 1,
  'Vice-President': 2,
  'Vice President': 2,
  'Secretary': 3,
  'Joint Secretary': 4,
  'Treasurer': 5,
  'Research Chair': 10,
  'Event Management Chair': 11,
  'Marketing & Communications Chair': 12,
  'Webmaster Chair': 13,
  'Finance Chair': 14,
  'Executive Member': 20,
  'Chair Member': 25,
  'General Member': 30,
};

const getTeamMembers = async (req, res) => {
  try {
    const filter = req.query.type ? { type: req.query.type } : {};
    const members = await TeamMember.find(filter);

    const sorted = members.sort((a, b) => {
      const rankA = ROLE_HIERARCHY[a.position] || 50;
      const rankB = ROLE_HIERARCHY[b.position] || 50;
      if (rankA !== rankB) return rankA - rankB;
      return (a.hierarchyOrder || 100) - (b.hierarchyOrder || 100);
    });

    res.json(sorted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTeamMember = async (req, res) => {
  try {
    const member = await TeamMember.create(req.body);
    res.status(201).json(member);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateTeamMember = async (req, res) => {
  try {
    const member = await TeamMember.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteTeamMember = async (req, res) => {
  try {
    const member = await TeamMember.findByIdAndDelete(req.params.id);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json({ message: 'Member removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTeamMembers, createTeamMember, updateTeamMember, deleteTeamMember };