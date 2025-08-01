const jwt = require("jsonwebtoken")

const authMiddleware = (req,res,next)=>{
    console.log("Middleware")
    let token = req.headers.authorization
    
    if(token){
        token = token.split(" ")[1]
        console.log(token)
        
        try{
            const decodedtoken =  jwt.verify(token,"SECRET_JWT")
            req.user = decodedtoken
            next()

            console.log(decodedtoken)
        }catch(e){
            res.status(401).json({message:"unAuthorized"})
        }
        
    }else{
        res.status(401).json({message:""})
    }
    
}

module.exports = authMiddleware