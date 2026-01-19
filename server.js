const express = require("express")
const cors = require("cors")
const app = express()
const sql = require("mariadb")
const dbConfig = require("./config/database").development
const path = require('path')
const routes = require("./routes/routes")
const PORT = 8090 

app.use(express.json());
app.use(cors())
app.use(express.urlencoded({ extended: true })); 
app.use(express.static(path.join(__dirname, 'public')))
app.use(express.static(path.join(__dirname)));

app.listen(PORT)


// connection on db
let pool = new sql.createPool(dbConfig)
app.use(async(req, res, next)=>{
    res.locals.pool = pool
    next()
})

app.use(routes)

