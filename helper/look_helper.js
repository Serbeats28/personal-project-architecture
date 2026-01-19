const path = require("path")
const fs = require('fs');
const xml2js = require('xml2js');

const lookClass = {
    XmlReader: function(dir_menu_path){
        return new Promise((resolve, reject)=>{
            fs.readFile(dir_menu_path, 'utf-8', (err, data)=>{
                if(err) resolve([])
                resolve(data)
            })
        })
    },
    ParseXml: function(xml_data){
        return new Promise((resolve, reject) => {
            xml2js.parseString(xml_data,{ explicitArray: false }, (err, result) => {
                if (err) resolve([])
                resolve(result)
            })
        })
    },
    SortArr: function(array){
        array.sort((a, b) => a.description.localeCompare(b.description))

        array.forEach(item => {
            if(item.data)item.data.sort((a, b) => a.description.localeCompare(b.description))
        })

        return array
    },
    SecurityAccess: async(conn) =>{
        try {
            let user_id = 1 // change into session 
            let get_security_access = await conn.query(`SELECT mak.id AS id, mak.security_key AS access_key, mak.code as code, mak.description AS description
                FROM user_security_keys usk 
                LEFT JOIN menu_access_keys mak ON usk.security_key_id = mak.id 
                WHERE usk.user_id = ?`, [user_id])
        
            return get_security_access
        } 
        catch (err) {
            console.log("look helper", err)
        }
    },
    ValidateAccess: async function (conn, object){
        try {
            
            let obj = {}
            let get_security_access = await this.SecurityAccess(conn)
            
            
            if(object.access_key == "always_show"){
                obj = {
                    id: object.id,
                    access: object.access_key,
                    value: object.description,
                    description: object.description,
                    view: object.view
                }
            }
            // process the access key without a child access key
            if(object.data === undefined && object.access_key !== "always_show"){
                const access_obj = await this.ProcessMenuAccessKey(object.access_key, get_security_access)
                
                if(Object.entries(access_obj).length == 0) return 
                obj = {
                    id: access_obj.id,
                    value: object.description,
                    description: object.description,
                    access: access_obj.access,
                    view: object.view
                }
            }

            //process child access key
            if(object.data !== undefined && object.access_key !== undefined && object.access_key !== "always_show"){
                let parent_obj = await this.ProcessMenuAccessKey(object.access_key, get_security_access)
                
                if(Object.entries(parent_obj).length == 0) return 
                obj = {
                    id: parent_obj.id,
                    value: object.description,
                    description: object.description,
                    access: parent_obj.access,
                    data: []
                }

                for(const child_item of object.data){
                    let child_access = await this.ProcessMenuAccessKey(child_item.access_key, get_security_access)
                    obj.data.push({
                        id: child_access.id,
                        value: child_item.description,
                        description: child_item.description,
                        access: child_access.access,
                        view: child_item.view
                    })
                }
            }

        
            return obj
        } 
        catch (err) {
            console.log("look helper", err)
        }
    },
    ProcessMenuAccessKey: function(xml_access, db_security_access){
        try {
            let result_obj = {}

            for(const security of db_security_access){
                if(xml_access !== security.access_key) continue

                if(xml_access === security.access_key) {
                    result_obj = {
                        id: security.id,
                        access: security.access_key,
                        description: security.description
                    }
                }
            }
            
            return result_obj
            
        } catch (err) {
            console.log("look helper", err)
        }
    },
    ProcessAccessKey: function(xml_access, db_security_access){
        try {
            let result_obj = {}

            for(const security of db_security_access){
                if(xml_access !== security.access_key) continue

                if(xml_access === security.access_key) {
                    result_obj = {
                        id: security.id,
                        access: security.access_key,
                        code: security.code,
                        description: security.description
                    }
                }
            }
            
            return result_obj
            
        } catch (err) {
            console.log("look helper", err)
        }
    },
    CheckParams: async function(conn, data){
        try {
            let result = await Promise.all(
                data.map(async (item) =>{
                    let look_up_data = await this.JsLookUpHelper(conn, item.data_source)
                    if(look_up_data == undefined) return
                    
                    let formatted_look_up = look_up_data.map((entry)=>({
                        id: entry.id.toString(),
                        value: entry.value 
                    }))
                
                
                    return {
                        ...item,
                        look_source: formatted_look_up
                    }
                })
            )
            return result
        } 
        catch (err) {
            console.log("look up helper", err)
        }
    },
    JsLookUpHelper: async function(conn, resources){
        try {
            let sql = ""
            
            switch (resources) {
                case 'year_level':
                    sql = `SELECT -1 AS id, '(All)' AS value
                            UNION ALL
                            SELECT id , name AS value FROM student_year_level`
                    break;
                case 'section':
                    sql = `SELECT -1 AS id, '(All)' AS value
                            UNION ALL
                            SELECT id, name AS value FROM sections`
                    break
                default:
                    return
            }
            
            let result = await conn.query(sql)

            return result
        } 
        catch (err) {
            console.log("look up helper", err)
        }
    },
    SringConverter: async function(record) {
        try {
            let record_arr= []
            if (Array.isArray(record)) {
                for (const key of record) {
                    // Loop through each key in the record
                    for (const prop in key) {
                        // Check if the value is of type BigInt
                        if (typeof key[prop] === 'bigint') {
                            key[prop] = key[prop].toString() // Convert BigInt to string
                        }
                    }
                    record_arr.push(key)
                }
            }
            
            return record_arr
        } 
        catch (err) {
            console.log("look up helper",err)
        }
    }

}

module.exports = lookClass