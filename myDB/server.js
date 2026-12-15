const express = require('express');
const mySql = require('mysql2');
const { Connection } = require('mysql2/promise');
require('dotenv').config();
let app = express();

app.use(express.json());


let db = mySql.createPool({ 
host:process.env.DB_HOST,
port:process.env.DB_PORT,
user:process.env.USER,
password:process.env.PASSWORD,
database:process.env.DB,
connectionLimit:10,
waitForConnections:true,
queueLimit:0

});

async function handleConnection(){
try{
let connection = await db.getConnection();
 connection.release();
console.log("DB connected!");
app.listen(process.env.SERVER_PORT, ()=>{
console.log(`Server is running on: ${process.env.SERVER_PORT}`);
})
}catch(err){
console.log(`DB is failed to connect`, err);
}
}
handleConnection();

//MySql Connection
/*let db = mySql.createConnection({ 
host:process.env.DB_HOST,
port:process.env.DB_PORT,
user:process.env.USER,
password:process.env.PASSWORD,
database:process.env.DB_MYDB
});*/
 
/*db.connect((err, data)=>{
if(err){
console.log("Database is not connected", err);
}else{
console.log("Database is connected!");
}
}); */

//Server connection
/*app.listen(process.env.SERVER_PORT, ()=>{ 
 console.log(`Server is up and running ${process.env.SERVER_PORT}`);
});*/

/*async function connectionFlow(){
try{
await db.connect();
console.log("SQL DB is connected");

app.listen(process.env.SERVER_PORT, ()=>{ 
 console.log(`Server is up and running ${process.env.SERVER_PORT}`);
});
}catch(err){
console.log("MySql db is not connected", err);
}
}
connectionFlow(); */

