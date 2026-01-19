const path = require("path")
const fs = require('fs');
const xml2js = require('xml2js');
const lookup = require('../helper/look_helper')

const viewController = {
    getIndex: async (req, res)=>{
        let isLogin = true 
        try {
            if(isLogin) res.sendFile(path.join(__dirname, '../views', 'index.html'))
            // res.sendFile(path.join(__dirname, '../views', 'test.html'))
        } catch (err) {
            console.log(err)
        }
    },
    getUserDetail: async(req, res) =>{
        let error_message = ""
        let conn
        try {
            conn = await res.locals.pool.getConnection()
            try {
                
                return res.json({error_message: error_message, user_name: 'Administrator'})
            } 
            catch (err) {
                error_message = err.message
            }
        } 
        catch (err) {
            return res.json({error_message: error_message})
        }
        finally{
            if(conn) conn.release()
        }
    },
    getMenu: async(req, res) =>{
        let error_message = ""
        let conn
        try {
            let dir_menu_path = path.join(__dirname,'../assets/xml/menu.xml')
            conn = await res.locals.pool.getConnection() // get connection

            try {
                let xml_menu = await lookup.XmlReader(dir_menu_path)
                let menu_data = await lookup.ParseXml(xml_menu)
                
                let menu_arr = []
                let secured_menu_arr = []

                if(Object.entries(menu_data).length == 0) throw new Error("Error loading menu")
                
                const menus = menu_data.menu.item
                const submenus = menu_data.menu.items
            
                // process the menus without sub menu
                for(const item of menus){
                    menu_arr.push({...item['$']})
                }

                // process menu with sub menu 

                for(const submenu of submenus){
                    let parent = {...submenu['$']}
                    parent.data = []

                    for(const sub_menu_item of submenu.item){
                        parent.data.push({...sub_menu_item['$']})
                    }

                    menu_arr.push(parent)
                }
            
                for(const menu of menu_arr){
                    if(menu.access_key == undefined) continue
                    const clean_menu = await lookup.ValidateAccess(conn, menu)

                    secured_menu_arr.push(clean_menu)
                }
                
                return res.json({error_message: error_message, menu: lookup.SortArr(secured_menu_arr)})
            } 
            catch (err) {
                error_message = err.message
                throw new Error(error_message)
            }
        }
        catch (err) {
            return res.json({error_message: error_message})
        }
        finally{
            if(conn) conn.release()
        }
    },
    getViewConfig: async(req, res) =>{
        let error_message = ""
        let conn 
        let params = req.body
        let user_id = 1 // change into session id
        try {
            conn = await res.locals.pool.getConnection()
            try {
                let user_access = []
                let dir_view_path = path.join(__dirname, `../assets/xml/views/${params.access_key}.xml`)
                let xml_view = await lookup.XmlReader(dir_view_path)
                let xml_configuration = await lookup.ParseXml(xml_view)

                if(!xml_configuration) throw new Error("No module Found")
                
                let object_access =  xml_configuration.config.$ // access key
                let seperated_access = []
                let form_access_view = {}

                for(const [key,val] of Object.entries(object_access)){
                    if(val === params.access_key || key === 'fetch') continue // if equal skip the security key
                    if(key === 'open_form' || key === 'new_form'){
                        form_access_view[key] = val
                        continue
                    }

                    const get_security_access = await lookup.SecurityAccess(conn)
                    let check_access = lookup.ProcessAccessKey(val, get_security_access)
                    seperated_access.push(check_access)
                }
                
                
                let paremeter_config = xml_configuration.config.parameters.parameter // for filtering 
                
                let parameter_array = paremeter_config.map(params => ({
                    name: params.$.name,
                    type: params.$.type,
                    value: params.$.value,
                    data_look_up_source: params.$.data_look_up_source,
                    caption: params.$.caption,
                    width: params.$.width,
                    inputWidth: params.$.inputWidth,
                    vissible: params.$.visible === 'true'
                }))

                let filter_config = []
                let params_values = {}
                let command_text = ''
                for(const key of parameter_array){
                    if(key.value == 'session_id') continue
                    if((!key.type || !key.data_look_up_source || !key.caption || key.vissible == false || key.value !== '') && key.name === '') continue

                    params_values[key.name] = key.value
                    filter_config.push({ name: key.name, caption: key.caption, data_source: key.data_look_up_source, width: key.width, inputWidth: key.inputWidth,vissible: key.vissible})
                }
                
                // this is returning filtering json to front end
                let param_json = await lookup.CheckParams(conn, filter_config)
                let complete_filter_config = param_json.map(item =>{
                    const key = item.name
                    const value = params_values[key]
                    const selected = item.look_source.filter(data => parseInt(data.id) === parseInt(value))
                    if(selected[0] == undefined) throw new Error("Error Loading")
                    return {
                        ...item, 
                        default_value: selected[0]
                    }
                })

                // column of table 
                let columns = xml_configuration.config.columns.column
                let column_config = xml_configuration.config.columns.$
                let col_data = []
                
                for(const col of columns){
                    col_data.push
                    ({
                        name: col.$.name, 
                        headerText: col.$.headerText, 
                        visible: col.$.visible === "true", 
                        scope: col.$.scope,
                        width: col.$.width,
                        footer_count: col.$.footer
                    })
                }
                
                user_access =
                    [{
                        user_action_access: seperated_access, user_filter: complete_filter_config, 
                        col_data: col_data,is_enable_check_box: column_config.is_enable_check_box == "true", 
                        is_enable_footer: column_config.is_enable_footer == "true",
                        form_access: form_access_view
                    }]

                return res.json({error_message: error_message, user_access: user_access})
            }
            catch (err) {
                error_message = err.message
                throw new Error(error_message)
            }
        } 
        catch (err) {
            console.log(err)
            return res.json({error_message: error_message})
        }
        finally{
            if(conn) conn.release()
        }
    },
    loadGridData : async (req, res) =>{
        let conn
        let error_message = ""
        let params = req.body
        let params_val = params.param_values !== '' ? JSON.parse(params.param_values) : ''
        let is_load_all = params.is_load_all.toString() == 'true'
    
        try {
            conn = await res.locals.pool.getConnection()
            try {
                let dir_view_path = path.join(__dirname, `../assets/xml/views/${params.access_key}.xml`)
                let xml_view = await lookup.XmlReader(dir_view_path)
                let xml_configuration = await lookup.ParseXml(xml_view)

                if(!xml_configuration) throw new Error("No module Found")

                let command_text = ''
                let data_fetch =  xml_configuration.config.$.fetch 
                
                
                // for parsing replacing commandtext 
                command_text = xml_configuration.config.commandtext
                let params_array = xml_configuration.config.parameters.parameter

                // on parameter xml get the important and store on array
                const parameters = params_array.map((item)=>({
                    name: item.$.name,
                    value: item.$.value
                }))

                let params_object = {}

                // store on object
                for(const parameter of parameters){
                    params_object[parameter.name] = parameter.value
                }

                let sanitize_params_object = {}
                let arr_object = [
                    {
                        id: 1,
                        name: 'yesy',
                        age: 24
                    },
                    {
                        id: 2,
                        name: 'yesy'
                    },
                ]

                for(const data of arr_object){
                    for(const [key, val] of Object.entries(data)){
                        
                        if(key == 'id' || key == 'name') continue

                        console.log({key, val})
                    }
                }
                // sanitize parameter
                for(const [key, value] of Object.entries(params_object)){
                    let replace_value = value
                    if(typeof value === 'string' && value.includes('session_id')){
                        replace_value = 1 // change into session id
                        sanitize_params_object[key] = replace_value
                        continue
                    }
                    sanitize_params_object[key] = params_val[key] || value
                }
            
                let fetch = !is_load_all ? data_fetch : 500
                let offset = parseInt(params.pager) * fetch

                // replacing fetch and offset
                command_text = command_text.replace(/:fetch/g, fetch).replace(/:offset/g, offset)

                // sanitize command text
                for(const [key, val] of Object.entries(sanitize_params_object)){
                    const placeholder = new RegExp(`:${key}`, 'g')
                    command_text = command_text.replace(placeholder, parseInt(val))
                }

        
                let records = await conn.query(command_text)
                let record = await lookup.SringConverter(records)
                let total_page = record.length == 0 ? 0 : Math.ceil(parseInt(record[0].js_total_rows) / parseInt(data_fetch))
                let page = record.length == 0 ? 0 : parseInt(params.pager) + 1

                return res.json({error_message: error_message, record:record, total_page: total_page, page:page })
            } 
            catch (err) {
                error_message = err.message
                throw new Error(error_message)
            }
        }
        catch (err) {
            return res.json({error_message: err.message})
        }
        finally{
            if(conn) conn.release()
        }
    }
}


module.exports = viewController