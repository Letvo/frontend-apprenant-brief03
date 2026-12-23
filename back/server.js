const express = require('express');

const app = express();

const PORT = 3000;

app.get('/' ,(req,res)=>{
    res.send("FROM BACKEND");
})

app.listen(PORT,()=> console.log(("SERVER LANCE VERS LE PORT" +PORT)))