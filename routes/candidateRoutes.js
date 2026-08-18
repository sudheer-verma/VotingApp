const express = require('express');
const router = express.Router();
const Candidate = require('../models/candidate');
const  {jwtAuthMiddleware} = require('./../jwt')
const User = require('../models/user');

const checkAdminRole = async (userId) => {
    try {
        const user = await User.findById(userId);

        console.log("USER FROM DB:", user);
        console.log("ROLE:", user?.role);

        if (!user) {
            return false;
        }

        return user.role === "admin";

    } catch (err) {
        console.log("Error in checking admin role:", err);
        return false;
    }
};

router.post('/', jwtAuthMiddleware, async (req, res) => {
    try {
        console.log("REQ.USER:", req.user);

        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Invalid or missing authenticated user' });
        }

        const isAdmin = await checkAdminRole(req.user.id);

        console.log("IS ADMIN:", isAdmin);

        if (!isAdmin) {
            return res.status(403).json({
                message: 'Access denied. Only admin can add candidates.'
            });
        }

        const candidate = new Candidate(req.body);
        const candidatesave = await candidate.save();

        res.status(201).json(candidatesave);

    } catch (err) {
        console.log("Candidate error:", err);

        res.status(400).json({
            message: err.message
        });
    }
});

router.put('/:candidateId', jwtAuthMiddleware, async (req, res) => {
    try {
        if (!(await checkAdminRole(req.user.id))) {
            return res.status(403).json({
                message: 'Access denied. Only admin can update candidates.'
            });
        }

        const candidate = await Candidate.findByIdAndUpdate(
            req.params.candidateId,
            req.body,
            { new: true }
        );

        if (!candidate) {
            return res.status(404).json({
                message: 'Candidate not found'
            });
        }

        res.status(200).json({
            message: 'Candidate updated successfully',
            candidate: candidate
        });

    } catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
})
router.delete('/:candidateId', jwtAuthMiddleware, async (req, res) => {
    try {
        if (!(await checkAdminRole(req.user.id))) {
            return res.status(403).json({
                message: 'Access denied. Only admin can delete candidates.'
            });
        }

        const candidate = await Candidate.findByIdAndDelete(
            req.params.candidateId
        );

        if (!candidate) {
            return res.status(404).json({
                message: 'Candidate not found'
            });
        }

        res.status(200).json({
            message: 'Candidate deleted successfully',
            candidate: candidate
        });

    } catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
});


router.post('/vote/:candidateId', jwtAuthMiddleware, async (req, res) => {
    const candidateId = req.params.candidateId;
    const userId = req.user.id;

    try {
        const candidate = await Candidate.findById(candidateId);

        if (!candidate) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.isVoted) {
            return res.status(400).json({
                message: "User has already voted"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                message: "Admin cannot vote"
            });
        }

        // Add user's vote
        candidate.votes.push({
            user: userId
        });

        // Mark user as voted
        user.isVoted = true;

        // Update vote count
        candidate.voteCount = candidate.votes.length;

        await candidate.save();
        await user.save();

        res.status(200).json({
            message: "Vote cast successfully"
        });

    } catch (err) {
        console.error("Vote error:", err);

        res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
});
router.get('/vote/count', async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({ voteCount: -1 });

        const voteRecord = candidates.map((candidate) => {
            return {
                party: candidate.party,
                count: candidate.voteCount
            };
        });

        res.status(200).json(voteRecord);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = router;