const express = require("express");
const mySql = require("mysql2/promise");
require("dotenv").config();

let app = express();
app.use(express.json());
app.use(express.urlencoded({extended:true})) //parse the url data into json form /human readable object


const db = mySql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER || "myDBUser",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});
//Q2_- CREATE 5 Table 5 => DDL Data Definition Language(CREATE, ALTER, DROP, TRUNCATE, RENAME)
app.get("/install", async (req, res) => {
  try {
    let productsTable = `CREATE TABLE IF NOT EXISTS products (
  product_id INT AUTO_INCREMENT,
  product_url VARCHAR(255) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  PRIMARY KEY (product_id)
)`;

    let productsPrice = `CREATE TABLE IF NOT EXISTS productPrice (
  price_id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  starting_price INT NOT NULL,
  price_range VARCHAR(255) NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(product_id)
)`;

    let productsDescription = `CREATE TABLE IF NOT EXISTS productsDescription (
  description_id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  description TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(product_id)
)`;

    let user = `CREATE TABLE IF NOT EXISTS user (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  user_name VARCHAR(255) NOT NULL,
  user_password VARCHAR(255) NOT NULL
)`;

    let orders = `CREATE TABLE IF NOT EXISTS orders (
  order_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES user(user_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
)`;
    //http://localhost:3000/productsTable
    await db.query(productsTable);
    await db.query(productsPrice);
    await db.query(productsDescription);
    await db.query(user);
    await db.query(orders);

    res.status(201).send("All Table is created");
  } catch (err) {
    console.log("Table is not created", err);
    res.status(500).send(err.message);
  }
});

/**INSERT */
app.post("/addProducts", async (req, res) => {
  try {
    const { productUrl, productName } = req.body;
    let productData = `INSERT INTO products(
product_url,
product_name
)VALUES(?, ?)`;
    let [data] = await db.query(productData, [productUrl, productName]);
    console.log("Product Data: ", data);
    res.status(201).send(`Product Data inserted at row :${data.insertId}`);
  } catch (error) {
    console.log("Data is not inserted");
    res.status(500).send(error.message);
  }
});

/**SELECT Data */
app.get('/getProducts', async(req, res)=>{

})

async function connectionFlow() {
  let dbConnect;
  try {
    dbConnect = await db.getConnection();
    console.log("MyDB is Connected");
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
