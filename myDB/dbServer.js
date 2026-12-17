const express = require("express");
const mySql = require("mysql2/promise");
require("dotenv").config();
const cors = require("cors");

let app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
//parse the url data into json form /human readable object
//productName=iPhone+16&productUrl=iphone-16&des......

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
    let productsDescription = `CREATE TABLE IF NOT EXISTS productsDescription (
  description_id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  product_brief_description TEXT NOT NULL,
  product_description TEXT NOT NULL,
  product_img  VARCHAR(225) NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(product_id)
)`;
    let productsPrice = `CREATE TABLE IF NOT EXISTS productPrice (
  price_id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  starting_price INT NOT NULL,
  price_range VARCHAR(255) NOT NULL,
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
/**
     Key        Value(req.body)
product_url <==> productUrl
product_name <==> productName
product_brief_description <==> productBriefDescription
product_description <==> productDescription
Product_img <==> productImg
starting_price <==> startingPrice
Price_range <==> priceRange
 */

/**INSERT */
app.post("/addProducts", async (req, res) => {
  let connection;
  try {
    const {
      productUrl,
      productName,
      productBriefDescription,
      productDescription,
      productImg,
      startingPrice,
      priceRange,
    } = req.body;
    console.log(req.body);

    connection = await db.getConnection();
    await connection.beginTransaction();

    //Products Table
    let productData = `INSERT INTO products(
product_url,
product_name
)VALUES(?, ?)`;
    let [productDetail] = await connection.query(productData, [
      productUrl,
      productName,
    ]);
    //console.log("Product Data: ", data);
    console.table(productDetail);
    const productId = productDetail.insertId;
    console.log("Product Id", productId);

    //Description table
    const descriptionDetail = `
      INSERT INTO productsDescription (
        product_id,
        product_brief_description,
        product_description ,
         product_img 
      )
      VALUES (?, ?, ?, ?)
    `;

    let [dDetail] = await connection.query(descriptionDetail, [
      productId,
      productBriefDescription,
      productDescription,
      productImg,
    ]);
    console.table(dDetail);

    //Price Table
    const priceDetail = `
      INSERT INTO productPrice (
        product_id,
        starting_price,
        price_range
      )
      VALUES (?, ?, ?)
    `;
    //connection.execute();is better
    let [pDetail] = await connection.query(priceDetail, [
      productId,
      startingPrice,
      priceRange,
    ]);
    console.table(dDetail);

    // await connection.commit(); => //Use commit to save the query /change
    res
      .status(201)
      .json({
        message: `Data inserted in Products, Product description and price :${productDetail.insertId}`,
      });
  } catch (error) {
    if (connection) {
      await connection.rollback(); //=> if something fail the process (insert data will over
    }
    console.log("Data is not inserted");
    res.status(500).json({ message: error.message });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

/**SELECT Data */
app.get("/getProducts", async (req, res) => {
  try {
    let allProduct = `SELECT * FROM products`;
    let allPrice = `SELECT * FROM productPrice`;
    let allDescription = `SELECT * FROM productsDescription`;
    // let pName = `SELECT * FROM products WHERE product_name = "Google phone"`;
    let [data] = await db.query(allProduct);
    let [dataPrice] = await db.query(allPrice);
    let [dataDescription] = await db.query(allDescription);
    //let [data] = await db.query(pName);
    console.table(data);
    console.table(dataPrice);
    console.table(dataDescription);
    
    res
      .status(200)
      .json({message: "Data successfully retrieved!"});
  } catch (err) {
    console.log("error ...");
    res.status(500).send(err.message);
  }
  // let result = db.query((err, result) => {
  //   if (err) {
  //     console.log("Error is to retrieve");
  //     res.status(500).send(err.message);
  //   }
  //   res.status(200).send("Successful");
  //});
});

async function connectionFlow() {
  let dbConnect;
  try {
    dbConnect = await db.getConnection();
    console.log("MyDB is Connected");
    let port = process.env.SERVER_PORT || 3000;
    app.listen(port, () => {
      console.log(`Port is running: ${port}`);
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
