const express = require("express");
const userModel = require("../models/user.model")
const webtoken = require("jsonwebtoken")
const crypto = require ("crypto")

//hash always return same input ka same output
//hash vapis se plain string main convert nhi hota 



const authRoutes = express.Router(); //agr humey app.js file ke alawa khi aur file main API use krni hai isilye express.router() ki need hain yha pr

authRoutes.post("/register", async (req, res) => {
    const {name, email, password} = req.body

    const isUserAlreadyExists = await userModel.findOne({email}) //findone use to find with  conditions

    if(isUserAlreadyExists) {
        return res.status(400).json({
            message: "user already exists with this email address"
        })
    }
    const hash = crypto.createHash("md5").update(password).digest("hex")

    const user = await userModel.create({
        name,email,password:hash
    })
    const token = webtoken.sign(
        {
            id: user._id, 
            email: user.email
        },
        process.env.JWT_SECRET
    )

    res.cookie("jwt_token", token)

    res.status(201).json({
        message:"user registered",
        user,
        token
    })
    
})

authRoutes.post("/protected", (req, res) =>{
    console.log(req.cookies);
    
})

authRoutes.post("/login",async (req, res) => {
    const {email, password} = req.body

    const user = await userModel.findOne({email})

    if (!user){
        return  res.status(404).json({
             message : "user not found with this email address"
        })
    }
    
    const isPasswordMatched = user.password === crypto.createHash("md5").update(password).digest("hex")

    if (!isPasswordMatched) {
        return res.status(401).json({
            message: "Invalid password"
        })
    }

    const token = webtoken.sign({
        id: user._id ,
    }, process.env.JWT_SECRET)

    res.cookie("jwt_token", token)

    res.status(200).json({
        message : "user logged in",
        user,
    })

})

module.exports = authRoutes;
