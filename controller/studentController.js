const lookUp = require('../helper/look_helper')

const studentController = {
    dataById: async function(req, res) {
        let id = req.body.id
        let error_message = ""
        let conn 
        try {
            conn = await res.locals.pool.getConnection()
            try {
                let record = await conn.query("SELECT student_number, first_name, last_name, year_level_id, section_id FROM student_details WHERE id = ?",[id])

                return res.json({error_message: error_message, record: record})
            }   
            catch (err) {
                throw new Error(err.message)
            }
        } 
        catch (err) {
            return res.json({error_message: err.message})
        }
        finally{
            if(conn) conn.release()
        }
    },
    getLookUp: async function(req, res) {
        let conn 
        
        try {
            conn = await res.locals.pool.getConnection()
            try {
                let sanitize_level = await lookUp.JsLookUpHelper(conn, 'year_level')
                let sanitize_section = await lookUp.JsLookUpHelper(conn, 'section')

                let obj_look_data = {
                    year_level: await lookUp.SringConverter(sanitize_level),
                    section: await lookUp.SringConverter(sanitize_section)
                }

            
                return res.json({data: obj_look_data})
            } 
            catch (e) {
                throw new Error(e.message)
            }
        } 
        catch (err) {
            return 
            res.json({error_message: err.message})
        }
        finally{
            if(conn) conn.release()
        }
    }
}

module.exports = studentController