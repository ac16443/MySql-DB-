const mysql = require("mysql2");
const express = require("express");
require('dotenv').config();

let app = express();
app.use(express.json());

/** CREATE && INSERT Data */
app.get("/addUsers", (req, res) => {
  let serverMsg = "User Table is Created";
  let users = `CREATE TABLE users (
  user_id  INT AUTO_INCREMENT PRIMARY KEY ,
  username VARCHAR(50)  NOT NULL,
  email VARCHAR(100) UNIQUE,
  city VARCHAR(50)
)`;

  let addUserData = `INSERT INTO users (username, email, city) VALUES
  ('Amele', 'amele@example.com', 'Austin'),
  ('Fre', 'fre@example.com', 'Dallas'),
  ('Bazin', 'bazin@example.com', 'Dallas'),
  ('Gech', 'gech@example.com', 'Dallas'),
  ('Haile', 'hail@example.com', 'Dallas');
`;

  db.query(users, (err, data) => {
    if (err) {
      console.log(err);
      return res.status(500).send(err.message);
    }

    db.query(addUserData, (err, data) => {
      if (err) {
        console.log(err);
        return res.status(500).send(err.message);
      }
      res.send(`User table is ready. Row inserted: ${data.affectedRows}`);
    });
  });
});

/**SELECT Data  retrieve data*/
app.get("/allUsers", (req, res) => {
  let allUsersList = `SELECT * FROM users`;
  db.query(allUsersList, (err, data) => {
    if (err) {
      console.log(err);
      return res.status(500).send(err.message);
    }
    res.status(200).json(data);
  });
});

/**UPDATE Data  make changes */




//Secure way of connection. protect credentials(environment variables) in .dotenv file
/*
let db = mysql.createConnection({
host: process.env.DB_HOST,
port: process.env.DB_PORT,
user: process.env.DB_USER,
password:process.env.DB_PASSWORD,
database:process.env.DB_NAME ,
})

db.connect((err) => {
  if (err) {
    console.log("Connection Error", err);
  } else {
    console.log("Connected!");
  }
});

//listen
let port = 5000;
app.listen(port, () => {
  console.log(`Server is running on port:${port}`);
});
*/


const db = mysql.createPool({ 
host: process.env.DB_HOST,
port: process.env.DB_PORT,
user: process.env.DB_USER,
password:process.env.DB_PASSWORD,
database:process.env.DB_NAME ,
connectionLimit:10,
waitForConnections:true,
queueLimit:0
});

async function connectionFlow(){
let connect;
try{
   connect = await db.getConnection();
  
 console.log(`DB is connected`);
app.listen(process.env.SERVER_PORT, ()=>{
console.log(`Server is running on:${process.env.SERVER_PORT}`);
})
}catch(err){
console.log(`DB is down!`, err);
}finally{
if(connect) connect.release();
}
}
connectionFlow();