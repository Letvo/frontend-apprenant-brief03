const express = require('express');
const db = require('./database');

const app = express();

const PORT = 3000;

app.get('/virus' ,(req,res)=>{
    db.all('SELECT * FROM virus',(err,rows)=>{
        if(err){
            res.status(500).json({"error": err.message})
        }
        else{
            res.json(rows);
        }


    })
})

app.listen(PORT,()=> console.log(("SERVER LANCE VERS LE PORT" +PORT)))