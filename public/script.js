let userId=localStorage.getItem("userId");

/* REGISTER */

function register(){

fetch("/register",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

username:document.getElementById("username").value,
password:document.getElementById("password").value

})

})
.then(res=>res.text())
.then(data=>{
alert(data);
window.location="login.html";
});

}

/* LOGIN */

function login(){

fetch("/login",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

username:document.getElementById("username").value,
password:document.getElementById("password").value

})

})
.then(res=>res.json())
.then(data=>{

localStorage.setItem("userId",data.userId);

window.location="dashboard.html";

});

}


/* ADD TRANSACTION */

function addTransaction(){

fetch("/addTransaction",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

user_id:userId,
type:document.getElementById("type").value,
category:document.getElementById("category").value,
amount:document.getElementById("amount").value,
date:document.getElementById("date").value

})

})
.then(res=>res.text())
.then(data=>{
alert(data);
loadCharts();
});

}

/* LOAD ALL CHARTS */

function loadCharts(){

loadExpenseChart();
loadMonthlyChart();
loadCategoryChart();
loadSavings();
loadPrediction();
checkBudget();

}

/* EXPENSE PIE */

function loadExpenseChart(){

fetch("/transactions/"+userId)

.then(res=>res.json())

.then(data=>{

let income=0;
let expense=0;

data.forEach(t=>{

if(t.type==="Income") income+=parseFloat(t.amount);
else expense+=parseFloat(t.amount);

});

new Chart(document.getElementById("expenseChart"),{

type:"pie",

data:{
labels:["Income","Expense"],
datasets:[{data:[income,expense]}]
}

});

});

}

/* MONTHLY */

function loadMonthlyChart(){

fetch("/monthly-spending/"+userId)

.then(res=>res.json())

.then(data=>{

let months=[];
let totals=[];

data.forEach(i=>{
months.push("Month "+i.month);
totals.push(i.total);
});

new Chart(document.getElementById("monthlyChart"),{

type:"bar",

data:{
labels:months,
datasets:[{
label:"Monthly Expenses",
data:totals
}]
}

});

});

}

/* CATEGORY */

function loadCategoryChart(){

fetch("/category-expense/"+userId)

.then(res=>res.json())

.then(data=>{

let categories=[];
let totals=[];

data.forEach(i=>{
categories.push(i.category);
totals.push(i.total);
});

new Chart(document.getElementById("categoryChart"),{

type:"doughnut",

data:{
labels:categories,
datasets:[{data:totals}]
}

});

});

}

/* SAVINGS */

function loadSavings(){

fetch("/savings/"+userId)

.then(res=>res.json())

.then(data=>{

let savings=data.income-data.expense;

let rate=(savings/data.income)*100;

document.getElementById("savingsRate").innerText="Savings Rate: "+rate.toFixed(2)+"%";

});

}

/* PREDICTION */

function loadPrediction(){

fetch("/prediction/"+userId)

.then(res=>res.json())

.then(data=>{

document.getElementById("prediction").innerText="Next Month Estimated Spending: ₹"+data.prediction;

});

}

/* BUDGET CHECK */

function checkBudget(){

fetch("/checkBudget/"+userId)

.then(res=>res.json())

.then(data=>{

if(data.total>data.budget){

alert("⚠ Budget exceeded!");

}

});

}

if(document.getElementById("expenseChart")){
loadCharts();
}
function loadSummary(){

fetch("/summary/"+userId)

.then(res=>res.json())

.then(data=>{

let income=data.income || 0;
let expense=data.expense || 0;
let balance=income-expense;

document.getElementById("totalIncome").innerText="₹"+income;
document.getElementById("totalExpense").innerText="₹"+expense;
document.getElementById("balance").innerText="₹"+balance;

});

}
loadSummary();
function loadCharts(){

loadSummary();
loadExpenseChart();
loadMonthlyChart();
loadCategoryChart();
loadSavings();
loadPrediction();
checkBudget();

}
async function downloadReport(){

  const res = await fetch("/summary/"+userId);
  const data = await res.json();

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Expense Tracker Report",20,20);

  doc.setFontSize(12);

  // 🔥 FIX: clean the values
  const income = Array.isArray(data.income) 
      ? data.income.join('') 
      : String(data.income).replace(/&/g,'');

  const expense = Array.isArray(data.expense) 
      ? data.expense.join('') 
      : String(data.expense).replace(/&/g,'');

  let balance = Number(income) - Number(expense);

  doc.text("Total Income: Rs. " + income,20,40);
  doc.text("Total Expense: Rs. " + expense,20,50);
  doc.text("Balance: Rs. " + balance,20,60);

  doc.text("Generated on: "+new Date().toLocaleDateString(),20,80);

  doc.save("expense_report.pdf");
}