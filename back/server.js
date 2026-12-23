const express = require('express');
const db = require('./database');
const cors = require ("cors");

const app = express();
app.use(cors());

const PORT = 3000;


app.get('/virus' ,(req,res)=>{

//Get all virus from database
    db.all('SELECT * FROM virus',(err,rows)=>{
        if(err){
            res.status(500).json({"error": err.message})
        }
        else{
            res.json(rows);
        }
    })
    
})

//get virus by id from database
app.get('/virus/:id',(req,res)=>{
    db.get('SELECT * FROM virus WHERE code_virus = ?',[req.params.id],(err,row)=>{
        if(err){res.status(500).json({"error" : err.message })}
        else if(!row) {res.json({"message": "Auncun virus trouvé avec l'id : " + req.params.id})}
        else{res.json(row)}
    })

});


app.listen(PORT,()=> console.log(("SERVER LANCE VERS LE PORT" +PORT)))