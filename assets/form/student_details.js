define(['core/master_form'], function(masterForm){
    function form(config){
        config.view = "Student Credentails"
        config.openAccess = 'student_details.Open'
        config.newAccess = ''
        config.loadUrl = '/student/data_by_id'
        
        this._config = config

    }

    form.prototype.getForm = async function(){
        let mf = new masterForm(this._config)
        let base = mf.baseClass()

        // create array object to store all element
        let lookup = function(){
            return new Promise((resolve)=>{
                webix.ajax().post('/student/get_look_ups',{},{
                    success: function(text, data){
                        let resp = data.json()
                        resolve(resp['data'])
                    },
                    error: function(){
                        errorMessageBox('Error Look up');
                        closeWaitBox();
                    }
                })
            })
        }

        let lookUpData = await lookup()
        const element =  () => {
            let elementArr = [
                {
                    id: 'student_number',
                    name: 'student_number',
                    label: 'Student Number',
                    inputWidth: 300,
                    viewType: 'input',
                    labelWidth:120,
                    required: true
                },
                {
                    id: 'year_level',
                    name: 'year_level_id',
                    label: 'Year Level',
                    inputWidth: 300,
                    viewType: 'select',
                    labelWidth:120,
                    options: lookUpData['year_level'],
                    required: true,
                },
                {
                    id: 'section',
                    name: 'section_id',
                    label: 'Section',
                    inputWidth: 300,
                    viewType: 'select',
                    labelWidth:120,
                    options: lookUpData['section'],
                    required: true
                }
            ]

            return elementArr
        }
        
        base.formElement = element()
        
        return base.getForm()
    }
    return form
})