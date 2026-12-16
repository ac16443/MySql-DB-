const mysql = require("mysql2/promise");
const express = require("express");
require("dotenv").config();

let app = express();
app.use(express.json());
app.use(express.urlencoded({extended:true})) //parse the url data into json form /human readable object

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
});

/** CREATE && INSERT Data */
app.get("/addUsers", async (req, res) => {
  let serverMsg = "User Table IF NOT EXISTS is Created";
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
  try {
    await db.query(users);
    let [data] = await db.query(addUserData);
    res.status(200).send(`${data.affectedRows}`);
  } catch (err) {
    console.log(err);
    res.status(500).send(err.message);
  }
  /* db.query(users, (err, data) => {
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
  }); */
});

/**SELECT Data  retrieve data*/
app.get("/allUsers", async (req, res) => {
  let allUsersList = `SELECT * FROM users`;
  try {
    const [data] = await db.query(allUsersList);
    res.status(200).send(`User information: ${data.affectedRows}`);
  } catch (err) {
    console.log(err);
    res.status(500).send(err.message);
  }

  /* db.query(allUsersList, (err, data) => {
    if (err) {
      console.log(err);
      return res.status(500).send(err.message);
    }
    res.status(200).json(data);
  });*/
});

/**UPDATE Data  make changes */

/***********************Student detail DEMO**************************/
/**CREATE TABLE */
app.get("/students", async (req, res) => {
  try {
    let studentsSchema = `CREATE TABLE IF NOT EXISTS students(
    student_id int auto_increment,
    student_first_name varchar(255) null,
    student_last_name varchar(225) null,
    student_email varchar(255) not null,
    student_batch varchar(225) not null,
     student_group varchar(225) not null,
    student_course varchar(225) not null,
  PRIMARY KEY(student_id)
    
)`;
    let [result] = await db.query(studentsSchema);
    console.log(`Result:${result.affectedRows}`);
    res.status(201).send("Table is created");
  } catch (err) {
    console.log("Table is already exist or not created!", err.message);
  }
});

/**INSERT  Data  in to students table*/
app.post("/addStudents", async (req, res) => {
  try {
const {firstName, lastName, email, batch, group, course} = req.body
 console.log("From Client side", req.body);
let studentsData =  `INSERT INTO  students (
    student_first_name,
    student_last_name,
    student_email,
     student_batch,
     student_group, 
     student_course
) VALUES (?, ?, ?, ?, ?, ?)` // ? used to prevent your code from sql injection:

 const [data] = await db.query(studentsData, [firstName, lastName, email, batch, group, course]);
console.log("Data: ", data);
 res.status(201).send(`student data added for ${data.affectedRows}Rows`)
  } catch (err) {
console.log(err);
//res.status(500).send(err.msg)
}
});


/** SELECT Data from Students Table */
app.get('/allStudents', async(req, res)=>{
try{
let studentsData = `SELECT * FROM students`;
let getByIdAZ = `SELECT * FROM students ORDER BY student_id ASC`;
let getByIdZA = `SELECT * FROM students ORDER BY student_id DESC`;
const [data] = await db.query(studentsData);
let list = data.map((item)=>{return item.student_first_name})
let listAZ = data.map((item)=>{return item.student_id})
 let listZA = data.map((item)=>{return item.student_id})
console.log("All Students", data);
res.status(200).json(`List of students: ${list}`)
}catch(err){
console.log(err);
res.status(500).send(err.message)
}
})


/**UPDATE PATCH DATA  */
app.patch('/student/:student_id', async(req, res)=>{
try{
 let {student_id} = req.params;
let {student_first_name} = req.body;
let updateData = `UPDATE students SET student_first_name = ? WHERE student_id = ?`;

const [updatedData] = await db.query(updateData, [student_first_name, student_id]);
console.log("Updated Data: ", updatedData);
if(updatedData.affectedRows === 0){
res.status(404).send( `Student data not found`);
}{
res.status(200).send(` Your data is updated` )
}
}catch(err){
console.log(err);
res.status(500).send(err.message)
}
})

/** PUT  */
app.put('/student/:student_id', async(req, res)=>{
try{
 let {student_id} = req.params;
let  {firstName, lastName, email, batch, group, course} = req.body
let updatedData = `UPDATE students SET student_first_name = ?, student_last_name = ?, student_email = ?, student_batch = ?, student_group = ?, student_course = ? WHERE student_id = ?`;

const [result] = await db.query(updatedData, [firstName, lastName, email, batch, group, course, student_id]);
console.log("Updated Data: ", updatedData);
if(result.affectedRows === 0){
res.status(404).send( `Student data not found`);
}
res.status(200).send(` Your data is updated` )

}catch(err){
console.log(err);
res.status(500).send(err.message)
}
});

/**DELETE Student */
app.delete('/student/:student_id', async(req, res)=>{
  try{
 const {student_id} = req.params;
let deleteStudent = `DELETE FROM students WHERE student_id`;
let [result] = await db.query(deleteStudent, [student_id]);
res.status(200).send('Student is deleted')
}catch(err){
console.log(err);
res.status(500).send(err.message)
}
})

async function connectionFlow() {
  let connect;
  try {
    connect = await db.getConnection();

    console.log(`DB is connected`);
    app.listen(process.env.SERVER_PORT, () => {
      console.log(`Server is running on:${process.env.SERVER_PORT}`);
    });
  } catch (err) {
    console.log(`DB is down!`, err);
  } finally {
    if (connect) connect.release();
  }
}
connectionFlow();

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

/**

All Students [
  {
    student_id: 10,
    student_first_name: 'Jafar',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 9,
    student_first_name: 'Jafar',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 8,
    student_first_name: 'Hiwot',
    student_last_name: 'AB',
    student_email: 'hi@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 7,
    student_first_name: 'Gech',
    student_last_name: 'AB',
    student_email: 'ga@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 6,
    student_first_name: 'Haile',
    student_last_name: 'AB',
    student_email: 'ha@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 5,
    student_first_name: 'Bazin',
    student_last_name: 'AB',
    student_email: 'ba@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 4,
    student_first_name: 'Fre',
    student_last_name: 'AB',
    student_email: 'fr@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 3,
    student_first_name: 'Endenia',
    student_last_name: 'AB',
    student_email: 'ea@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 2,
    student_first_name: 'AmFuadele',
    student_last_name: 'AB',
    student_email: 'fa@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 1,
    student_first_name: 'Amele',
    student_last_name: 'AB',
    student_email: 'am@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  }
]



amele@Amele MINGW64 /d/EVANGADI/Phase-3/week-16/MySql-DB-/MySql-101 (main)
$ npm start

> mysql-101@1.0.0 start
> node app.js

◇ injected env (6) from .env
DB is connected
Server is running on:5000
All Students [
  {
    student_id: 1,
    student_first_name: 'Amele',
    student_last_name: 'AB',
    student_email: 'am@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 2,
    student_first_name: 'AmFuadele',
    student_last_name: 'AB',
    student_email: 'fa@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 3,
    student_first_name: 'Endenia',
    student_last_name: 'AB',
    student_email: 'ea@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 4,
    student_first_name: 'Fre',
    student_last_name: 'AB',
    student_email: 'fr@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 5,
    student_first_name: 'Bazin',
    student_last_name: 'AB',
    student_email: 'ba@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 6,
    student_first_name: 'Haile',
    student_last_name: 'AB',
    student_email: 'ha@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 7,
    student_first_name: 'Gech',
    student_last_name: 'AB',
    student_email: 'ga@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 8,
    student_first_name: 'Hiwot',
    student_last_name: 'AB',
    student_email: 'hi@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 9,
    student_first_name: 'Jafar',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 10,
    student_first_name: 'Jafar',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  }
]


amele@Amele MINGW64 /d/EVANGADI/Phase-3/week-16/MySql-DB-/MySql-101 (main)
$ npm start

> mysql-101@1.0.0 start
> node app.js

◇ injected env (6) from .env
DB is connected
Server is running on:5000
All Students [
  {
    student_id: 1,
    student_first_name: 'Amele',
    student_last_name: 'AB',
    student_email: 'am@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 2,
    student_first_name: 'AmFuadele',
    student_last_name: 'AB',
    student_email: 'fa@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 3,
    student_first_name: 'Endenia',
    student_last_name: 'AB',
    student_email: 'ea@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 4,
    student_first_name: 'Fre',
    student_last_name: 'AB',
    student_email: 'fr@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 5,
    student_first_name: 'Bazin',
    student_last_name: 'AB',
    student_email: 'ba@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 6,
    student_first_name: 'Haile',
    student_last_name: 'AB',
    student_email: 'ha@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 7,
    student_first_name: 'Gech',
    student_last_name: 'AB',
    student_email: 'ga@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 8,
    student_first_name: 'Hiwot',
    student_last_name: 'AB',
    student_email: 'hi@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 9,
    student_first_name: 'Jafar',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 10,
    student_first_name: 'Jafar',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  }
]



amele@Amele MINGW64 /d/EVANGADI/Phase-3/week-16/MySql-DB-/MySql-101 (main)
$ npm start

> mysql-101@1.0.0 start
> node app.js

◇ injected env (6) from .env
DB is connected
Server is running on:5000



amele@Amele MINGW64 /d/EVANGADI/Phase-3/week-16/MySql-DB-/MySql-101 (main)
$ npm start

> mysql-101@1.0.0 start
> node app.js

◇ injected env (6) from .env
DB is connected
Server is running on:5000
All Students [
  {
    student_id: 1,
    student_first_name: 'Amele',
    student_last_name: 'AB',
    student_email: 'am@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 2,
    student_first_name: 'AmFuadele',
    student_last_name: 'AB',
    student_email: 'fa@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 3,
    student_first_name: 'Endenia',
    student_last_name: 'AB',
    student_email: 'ea@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 4,
    student_first_name: 'Fre',
    student_last_name: 'AB',
    student_email: 'fr@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 5,
    student_first_name: 'Bazin',
    student_last_name: 'AB',
    student_email: 'ba@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 6,
    student_first_name: 'Haile',
    student_last_name: 'AB',
    student_email: 'ha@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 7,
    student_first_name: 'Gech',
    student_last_name: 'AB',
    student_email: 'ga@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 8,
    student_first_name: 'Hiwot',
    student_last_name: 'AB',
    student_email: 'hi@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 9,
    student_first_name: 'Jafar',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  },
  {
    student_id: 10,
    student_first_name: 'Lawagaw',
    student_last_name: 'AB',
    student_email: 'ji@em.com',
    student_batch: 'Aug',
    student_group: 'G-3',
    student_course: 'MySql'
  }
]
 */