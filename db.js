const mysql = require("mysql2");

const db = mysql.createConnection({
host:"localhost",
user:"root",
password:"kruparani@123",
database:"expense_tracker"
});

db.connect(err=>{
if(err){
console.log("Database connection failed",err);
}else{
console.log("MySQL Connected");
}
});

module.exports=db;