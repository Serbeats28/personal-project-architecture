
module.exports = {
    "development":{
        "host": 'localhost',
        "user": 'root',
        "database": 'projects',
        "password": 'masterkey',
        "waitForConnections": true,
        "connectionLimit": 10,
        "port":3306,
        "pool": {
            "max": 1,
            "min": 1,
            "idleTimeoutMillis": 60000
        }
    }
}