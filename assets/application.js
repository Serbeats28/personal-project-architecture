// application.js
const loadMenu = function(nav){
    try {
        const view = nav.view.split('?')
        const accessKey = nav.accessKey
        const moduleName = nav.moduleName
        const content = nav.content
        
        const config = {
            moduleName: moduleName,
            view: view[0],
            accessKey: accessKey,
            content: content
        }
        webix.ajax().post("grid_view_config",{access_key: accessKey, module_name: moduleName}, {
            success: function(text, data){
                let response = data.json()

                if(response["error_message"].length > 0){
                    errorMessageBox(response["error_message"])
                    closeWaitBox()
                    return
                }

                config.config_view = response["user_access"]

                require([view[0]], function(view){
                    const gridView = new view(config)
                    gridView.getUI()
                })
            },
            error: function(){
                errorMessageBox('error loading')
                closeWaitBox()
            }
        })
    } 
    catch (err) {
        console.log(err)
    }
}

require(["core/common"], function(common) {
    showWaitBox('Intializing app..')
    webix.ajax().get('/views/getting_credentials',{}, function(text, data){
        require(["core/app"], function(App){
            // closeWaitBox()
            let myApp = new App({
                appName: "My project",
            })
            closeWaitBox()
            myApp.getUI()
        })
    })

})
