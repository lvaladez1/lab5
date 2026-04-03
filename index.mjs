import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "etdq12exrvdjisg6.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "zvnerhdx8ekjtxap",
    password: "zj8k0aibi8cvyg0k",
    database: "wtmax1t8lc3amlik",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName
                FROM q_authors
                ORDER BY lastName`;
    let sql2 = `SELECT DISTINCT category
            FROM q_quotes
            ORDER BY category`;
    const [rows] = await pool.query(sql);
    const [rows2] = await pool.query(sql2);
    res.render('index', {'authors': rows, 'categories': rows2});
});

app.get('/searchByKeyword', async (req, res) => {
    let userKeyword = req.query.keyword;
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE quote LIKE ?`;
    let sqlParams = [`%${userKeyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render('results', {'quotes': rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render('results', {'quotes': rows});
});

app.get('/searchByCategory', async (req, res) => {
    let userCat = req.query.category;
    let sql = `SELECT quote, authorId, category, firstName, lastName 
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE category = ?
                ORDER BY lastName`;
    const [rows] = await pool.query(sql, [userCat]);
    res.render('results', {'quotes': rows});
});

app.get('/searchByLikes', async (req, res) => {
    let min = req.query.min;
    let max = req.query.max;
    let sql = `SELECT quote, authorId, firstName, lastName, likes
                FROM q_quotes
                JOIN q_authors USING (authorId)`;
    let sqlParams = [];
    
    if (max && min) {
        sql += ` WHERE likes BETWEEN ? AND ?`;
        sqlParams = [min, max];
    } else if (max) {
        sql += ` WHERE likes BETWEEN ? AND ?`;
        min = 0;
        sqlParams = [min, max];
    } else if (min) {
        sql += ` WHERE likes >= ?`;
        sqlParams = [min];
    } else {
        sql += ` WHERE likes >= ?`;
        min = 0;
        sqlParams = [min];
    }

    const [rows] = await pool.query(sql, sqlParams);
    console.log(sql);
    console.log(rows.length);
    res.render('results', {'quotes': rows});
});

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT *
                FROM q_authors
                WHERE authorId = ?`;
    const [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT * FROM q_authors");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})