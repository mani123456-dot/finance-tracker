const express=require("express");
const bodyParser=require("body-parser");
const cors=require("cors");
const bcrypt=require("bcrypt");
const db=require("./db");

const app=express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

/* REGISTER */

app.post("/register",async(req,res)=>{

const {username,password}=req.body;

const hashed=await bcrypt.hash(password,10);

db.query(
"INSERT INTO users(username,password) VALUES(?,?)",
[username,hashed],
(err,result)=>{
if(err) return res.status(500).send(err);

res.send("User Registered");
});

});

/* LOGIN */

app.post("/login",(req,res)=>{

const {username,password}=req.body;

db.query(
"SELECT * FROM users WHERE username=?",
[username],
async(err,result)=>{

if(result.length===0){
return res.status(400).send("User not found");
}

const match=await bcrypt.compare(password,result[0].password);

if(match){

res.send({
message:"Login success",
userId:result[0].id
});

}else{
res.status(400).send("Wrong password");
}

});

});

/* ADD TRANSACTION */

app.post("/addTransaction",(req,res)=>{

const {user_id,type,category,amount,date}=req.body;

db.query(
"INSERT INTO transactions(user_id,type,category,amount,date) VALUES(?,?,?,?,?)",
[user_id,type,category,amount,date],
(err,result)=>{
if(err) return res.status(500).send(err);

res.send("Transaction Added");
});

});

/* GET TRANSACTIONS */

app.get("/transactions/:userId",(req,res)=>{

db.query(
"SELECT * FROM transactions WHERE user_id=?",
[req.params.userId],
(err,result)=>{
if(err) return res.status(500).send(err);

res.send(result);
});

});


/* MONTHLY SPENDING */

app.get("/monthly-spending/:userId",(req,res)=>{

db.query(

`SELECT MONTH(date) as month,SUM(amount) as total
FROM transactions
WHERE user_id=? AND type="Expense"
GROUP BY MONTH(date)`,

[req.params.userId],

(err,result)=>{
if(err) return res.status(500).send(err);

res.send(result);
});

});

/* CATEGORY EXPENSE */

app.get("/category-expense/:userId",(req,res)=>{

db.query(

`SELECT category,SUM(amount) as total
FROM transactions
WHERE user_id=? AND type="Expense"
GROUP BY category`,

[req.params.userId],

(err,result)=>{
if(err) return res.status(500).send(err);

res.send(result);
});

});

/* SET BUDGET */

app.post("/setBudget",(req,res)=>{

const {user_id,amount}=req.body;

db.query(
"INSERT INTO budgets(user_id,amount) VALUES(?,?)",
[user_id,amount],
(err,result)=>{
if(err) return res.status(500).send(err);

res.send("Budget Set");
});

});

/* CHECK BUDGET */

app.get("/checkBudget/:userId",(req,res)=>{

db.query(

`SELECT
(SELECT SUM(amount) FROM transactions WHERE user_id=? AND type="Expense") as total,
(SELECT amount FROM budgets WHERE user_id=? LIMIT 1) as budget`,

[req.params.userId,req.params.userId],

(err,result)=>{
if(err) return res.status(500).send(err);

res.send(result[0]);
});

});

/* SAVINGS */

app.get("/savings/:userId",(req,res)=>{

db.query(

`SELECT
SUM(CASE WHEN type="Income" THEN amount ELSE 0 END) as income,
SUM(CASE WHEN type="Expense" THEN amount ELSE 0 END) as expense
FROM transactions WHERE user_id=?`,

[req.params.userId],

(err,result)=>{
if(err) return res.status(500).send(err);

res.send(result[0]);
});

});

/* PREDICTION */

app.get("/prediction/:userId",(req,res)=>{

db.query(

`SELECT AVG(amount) as prediction
FROM transactions
WHERE user_id=? AND type="Expense"`,

[req.params.userId],

(err,result)=>{
if(err) return res.status(500).send(err);

res.send(result[0]);
});

});

app.listen(5000,()=>{
console.log("Server running on port 5000");
});
app.get("/summary/:userId",(req,res)=>{

  const userId=req.params.userId;

  db.query(

  `SELECT
  SUM(CASE WHEN type="Income" THEN amount ELSE 0 END) as income,
  SUM(CASE WHEN type="Expense" THEN amount ELSE 0 END) as expense
  FROM transactions
  WHERE user_id=?`,

  [userId],

  (err,result)=>{
    if(err) return res.status(500).send(err);

    const income = Number(result[0].income) || 0;
    const expense = Number(result[0].expense) || 0;

    res.json({
      income: income,
      expense: expense
    });
  });

});