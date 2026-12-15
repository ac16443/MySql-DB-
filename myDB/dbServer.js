const express = require("express");
const mySql = require("mysql2/promise");
require("dotenv").config();

let app = express();
app.use(express.json());

const db = mySql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER || "myDBUser",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
 connectionLimit:10,

});

async function connectionFlow() {
  let dbConnect;
  try {
    dbConnect = await db.getConnection();
console.log("MyDB Connected");
    let port = process.env.SERVER_PORT || 3000;
    app.listen(port, () => {
      console.log(`Port is running: ${process.env.SERVER_PORT}`);
    });
  } catch (err) {
    console.log(err);
  } finally {
    if (dbConnect) {
      dbConnect.release();
    }
  }
}

connectionFlow();

/*
let myDB = mySql.createConnection({
host:"localhost",
port: "3306",
user:"myDBUser",
password:"888QQQ",
database:"mydb2"

})


myDB.connect((err, data, field)=>{
if(err){
console.log("DB not connected");
}else{
console.log("DB Connected!");
}
});

let port = 3000
app.listen(port, ()=>{
console.log(`server is running ${port}`);
})
*/
