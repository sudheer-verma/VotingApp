const express = require('express');
const router = express.Router();
const User = require('../models/user');
const  {jwtAuthMiddleware,generateToken} = require('./../jwt')




router.get('/',async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})

router.post('/signup', async (req, res) => {
    try {
        const user = new User(req.body);
        const usersave = await user.save();
        console.log("data saved ")
        const token = generateToken({ id: usersave._id.toString(), role: usersave.role });
        console.log("token is ", token);

        res.status(201).json({ usersave: usersave, token: token });
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }

})


router.post('/login', async (req, res) => {
    try {
        const { adharCardNumber, password } = req.body;
        const user = await User.findOne({ adharCardNumber: adharCardNumber });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = generateToken({ id: user._id.toString(), role: user.role });
        res.json({ token });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/profile', jwtAuthMiddleware, async (req, res) => {
    try {
       const userData = req.user;
       const userId= userData.id;
       const user = await User.findById(userId);
       if(!user){
        return res.status(404).json({ message: "User not found" });
       }
       res.status(200).json({user:user});
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: err.message });
    }
});

router.put('/profile/password', jwtAuthMiddleware, async (req, res) => {
    try {
       const userId = req.user.id;
       const { currentPassword, newPassword } = req.body;
       const user = await User.findById(userId);

       if (!user) {
         return res.status(404).json({ message: "User not found" });
       }

       if (!(await user.comparePassword(currentPassword))) {
        return res.status(400).json({ message: "Current password is incorrect" });
       }
       user.password = newPassword;
       await user.save();
       res.status(200).json({ message: "Password updated successfully" });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;