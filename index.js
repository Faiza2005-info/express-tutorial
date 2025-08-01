//importation of express
const express = require("express")
const mongoose =require("mongoose")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const Todo = require("./models/Todo")
const cors = require("cors")
const User = require("./models/User")
const authMiddleware = require("./middlewares/authMiddleware")
const adminMiddleware = require("./middlewares/adminMiddleware")

//create the server 
const app = express()
app.use(express.json())

//pour accepter les requetes qui viennent de ce domain
app.use(cors({
    origin:"http://localhost:5173"
}))



//get all todos
app.get("/todos", authMiddleware ,adminMiddleware,async(req,res)=>{
    //communicate with base de données
    try{
        const todos = await Todo.find()
        //{ age: { $gt: 25 } })
    res.json({message:"Todos list has been fetched successfully ",data:todos})
    }catch(error){
        res.status(500).json({message:error.message})
    }
})


//create new todo 
app.post("/todos",authMiddleware,adminMiddleware,async(req,res)=>{
    //without BDD
    // users.push({
    //     name:req.body.name,
    //     id:req.body.id

    //BDD
    try{
        const newTodo = new Todo ({
            name:req.body.name,
            createdBy: req.user.email
    })

    await newTodo.save()
    const todos = await Todo.find()

    res.json({message:"Todo has been created successfully" ,todos:todos})
}catch(error){
        res.status(500).json({message:"Something went wrong"})
    }
})

//get todo details
app.get("/todos/:id/",async(req,res)=>{
    //BDD 
    try{
        const todo = await Todo.findOne({_id: req.params.id})  //findOne for unique keys : id , email ...
        
        res.json({message:"Todo details",todo:todo})
    }catch(error){
        res.status(500).json({message:error.message})
    }
})

    //whithout BDD 
    // const uesrId = Number(req.params.id)
    // const user = users.find((u)=>u.id === uesrId)
    // res.json({message:"User details",user:user})




app.delete("/todos/:id",async(req,res)=>{
    try{
        const todo = await Todo.findOne({_id:req.params.id})
    if(!todo){
        return res.status(404).json({message:"Todo does not exists"})
    }
    await Todo.deleteOne({_id:req.params.id})
    const newTodos = await Todo.find()
    res.status(200).json({message:`User with name of ${todo.name} has been deleted succesfully`,todos:newTodos })

}catch(error){
    res.status(500).json({message:error.message})
}

})

//Update specific todo 
app.put("/todos/:id", async(req, res) =>{
    //BDD

    try{
        const todoId = req.params.id;
        const todo = await Todo.findOne({_id:todoId})

        if(!todo){
            return res.status(404).json({message:"Todo does not exsits "})
        }

        await Todo.updateOne({_id:todoId},{
            name:req.body.name})
    
        const updateTodo = await Todo.findOne({_id:todoId})
        res.status(200).json({message : "Todo has updated successfully ",todo:updateTodo})
    
    }catch(error){
        res.status(500).json({message:error.message})
    }

})
    //without bdd

    // const userId = Number(req.params.id);
    // const userIndex = users.findIndex((item) =>item.id === userId)
    // if (userIndex === -1) {
    //     return res.status(404).json({ message: "User does not exists" })
    // }
    // users[userIndex].name = req.body.name;

    // res.status(200).json({message:"User has been updated succeffuly"})

    // })


    //Authentication
app.post("/register",async(req,res)=>{
    try{
        //Get the user informations
        const {email,password,name} =req.body //destraction

        // const email = req.body.email
        // const password = req.body.password
        // const name = req.body.name

        if(!email || !password || !name){
            return res.status(400).json({message : "Messing informations"})
        }
        const isExistsUser = await User.findOne({email:email})

        //Verify if the user already exists
        if(isExistsUser){
            return res.status(400).json({messag:"Email already has been taken"})
        }

        //add to db
        const encryptedPassword = await bcrypt.hash(password,12)
        
        const newUser = new User({
            name:name,
            email:email,
            password:encryptedPassword,
            role:"admin"
        })
        await newUser.save()

         //send the response
        res.status(201).json({message:"User created",user:newUser})

        }catch(error){
            res.status(500).json(error.message)
        }
    })

app.post("/login",async(req,res)=>{
    try{
        //get user inputs
        const {email,password,name} = req.body
        
        //verify if some input is empty
        if(!email || !password ){
            return res.status(400).json({message:"Missing data"})

        }
        //check if the user exists by isValidPassword
        const user = await User.findOne({email:email})

        if(!user){
            return res.status(400).json({message:"Invalid credentials"})
        }

        //Verify if password is valid 
        const isValidPassword = await bcrypt.compare(password,user.password)

        if(!isValidPassword){
            return res.status(400).json({message:"Invalid credentials"})
        }
        user.password = undefined

        const token = jwt.sign({email:user.email,id:user._id,role:user.role},"SECRET_JWT",{
            expiresIn : "1h"
        })


        return res.status(200).json({message:"Loged in successfully ",user:user,token:token})

    }catch(error){
        res.status(500).json({messag:"Somthing went wrong"})
    }
})


app.get("/profile",authMiddleware,async (req,res)=>{
    try{
        const userId = req.user.id
        const connectedUser = await User.findOne({_id:userId})
        res.status(200).json({message:"User details ",user:connectedUser})
    }catch(e){
        res.status(500).json(e.message)
    }
})



//Authorization 

//dans un fichier de middlewares







//BDD
mongoose.connect("mongodb://localhost:27017/todo-app",{
    serverSelectionTimeoutMS :5000
})
    .then(()=>{
        app.listen(5000,()=>{
        console.log("The server is starting")
        
    })
}).catch((err)=>{
    console.log(err)
})

