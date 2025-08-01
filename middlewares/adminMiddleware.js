const jwt = require("jsonwebtoken")


const adminMiddleware = (req,res,next)=>{
    const user = User.findOnd({_id:req.user.id})
    if(req.user.role !== "admin"){
        return res.status(401).json({message : "unAuthorized"})
    }
    next()
   
    
}

module.exports = authMiddleware