define([], function(){
    function form(config){
        if(!config) config = {}
        this._newAccess = config.newAccess 
        this._openAccess = config.openAccess 
        this._config = config
    }

    form.prototype.baseClass = function() {
        let self = this
        const generatorIds = function(){
            return Math.floor(100000 + Math.random() * 900000)
        }

        let form = {
            me: self,
            ids: {
                form: 'form-' + generatorIds(),
                toolbarIds: {
                    newButton: 'newButton' + generatorIds(),
                    saveButton: 'saveButton' + generatorIds(),
                    editButton: 'editButton' + generatorIds(),
                    cancelButton: 'cancelButton' + generatorIds(),
                }
            },
            modalToolBar: function(){
                let toolbarContainer = document.createElement('div')
                toolbarContainer.classList.add("container-fluid", "modal-toolbar")
                toolbarContainer.style.backgroundColor = 'rgb(176, 42, 55)'
                toolbarContainer.style.height = '40px'
                toolbarContainer.style.color = 'white'
                toolbarContainer.style.display = 'flex'
                toolbarContainer.style.alignItems = 'center'
                toolbarContainer.style.padding = '0 15px'
                toolbarContainer.style.justifyContent = 'space-between'
            
                
                // Right side: Close button
                let rightSide = document.createElement('div')
            
                let span = document.createElement('span')
                span.innerHTML = `<i class="fa-solid fa-xmark pt-2 form-icon" id="closeModal"></i>`
                span.style.fontSize = '20px'
                span.style.cursor = 'pointer'
            
                span.addEventListener("click", function () {
                    let modal = document.querySelector(".modal-container")
                    if(modal) modal.remove()
                })
                
                let leftSide = this.toolbarUI()
                rightSide.append(span)
                
                // Append both sides to toolbar
                toolbarContainer.append(leftSide, rightSide)

                return toolbarContainer
            },
            toolbarUI: function(){
                let selfForm = this
                
                // Left side: Title and Buttons
                let leftSide = document.createElement('div')
                leftSide.style.display = 'flex'
                leftSide.style.alignItems = 'center'
                leftSide.style.gap = '10px' // Spacing between elements
            
                let title = document.createElement('span')
                title.innerText = self._config.view
                title.style.fontSize = '18px'
                title.style.fontWeight = 'bold'
                
                let newButton = document.createElement("button")
                newButton.classList.add("btn", "text-white")
                newButton.innerHTML = `<i class="fa-solid fa-plus"></i> New`
                newButton.style.fontSize = "10px"
                newButton.id = this.ids.toolbarIds.newButton
                newButton.addEventListener("click", function(){
                    let form = document.querySelector(`#${selfForm.ids.form}`) || selfForm.getMasterForm()
                    selfForm.setReadOnly(form, false)
                    selfForm.toggleAllbutton()
                    document.querySelector(`#${selfForm.ids.toolbarIds.saveButton}`).style.display = "block"
                    document.querySelector(`#${selfForm.ids.toolbarIds.cancelButton}`).style.display = "block"
                })

                let saveBtn = document.createElement('button');
                saveBtn.innerHTML = `<i class="fas fa-save"></i> Save`
                saveBtn.classList.add("btn", "text-white") // Bootstrap styles
                saveBtn.style.fontSize = "10px"
                saveBtn.style.display = "none"
                saveBtn.id = this.ids.toolbarIds.saveButton
                saveBtn.addEventListener("click", function(){
                    let form = document.querySelector(`#${selfForm.ids.form}`) || selfForm.getMasterForm()
                    selfForm.onSave(form)
                })

                let editButton = document.createElement('button')
                editButton.classList.add("btn", "text-white")
                editButton.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Edit`
                editButton.style.fontSize = "10px"
                editButton.id = this.ids.toolbarIds.editButton
                editButton.addEventListener("click", function(){
                    console.log("action edit")
                })
                
                let cancelButton = document.createElement('button')
                cancelButton.classList.add("btn", "text-white")
                cancelButton.innerHTML = `<i class="fas fa-times"></i> Cancel`
                cancelButton.style.fontSize = "10px"
                cancelButton.style.display = "none"
                cancelButton.id = this.ids.toolbarIds.cancelButton
                cancelButton.addEventListener("click", function(){
                    console.log(selfForm)

                })
                leftSide.append(title, newButton, saveBtn, editButton, cancelButton)

                return leftSide
            },
            formElement:{
                
            },
            formUI: function() {
                let container = document.createElement('div')
                container.classList.add('container-fluid')
                

                let row = document.createElement('form')
                row.classList.add('row')
                row.id = this.ids.form
            
                this.formElement.forEach(element => {
                    let formGroup = document.createElement('div')
                    formGroup.classList.add('row', 'mb-2','mt-2') // Bootstrap spacing for form groups
            
                    // Label
                    let label = document.createElement('label')
                    label.innerText = element.label
                    label.classList.add('col-sm-2', 'col-form-label')
                    label.setAttribute('for', element.id)
                    label.setAttribute("data-name", element.label)

                    label.style.fontSize = '13px'
                    label.style.width = `${element.labelWidth}px`
                    // Input Container
                    let inputCol = document.createElement('div')
                    inputCol.classList.add('col-sm-10')
                    
                    let input
                    let option
                    
                    switch (element.viewType) {
                        case 'input':
                            input = document.createElement('input')
                            input.classList.add('form-control')
                            input.style.width = `${element.inputWidth}px`
                            if(element.required) input.setAttribute("required", element.required)
                            
                            break;
                        case 'select':
                            input = document.createElement('select')
                            input.classList.add('form-control')
                            input.style.width = `${element.inputWidth}px`
                            if(element.required) input.setAttribute("required", element.required)
                            
                            element.options.forEach(op =>{
                            
                                option = document.createElement("option")
                                option.value = op.id 
                                option.textContent = parseInt(op.id) === -1 ? "" : op.value
                                input.appendChild(option)
                            })
                            
                            break;
                        default:
                            return;
                    }
            
                    input.id = element.id
                    input.name = element.name
            
                    // Append elements
                    inputCol.appendChild(input)
                    formGroup.appendChild(label)
                    formGroup.appendChild(inputCol)
                    row.appendChild(formGroup)
                });
            
                container.appendChild(row)
                return container
            },
            modal:  function() {
                let modalBody = document.createElement('div');
                modalBody.classList.add('modal-body', 'container-fluid');
                modalBody.id = 'modalBody'
                modalBody.style.backgroundColor = "#ffffffe8"

                modalBody.append(this.modalToolBar())
                modalBody.append(this.formUI())
                return modalBody;
            },
            modalContainer: function() {
                let modalContainer = document.createElement('div');
                modalContainer.classList.add('modal-container')
                modalContainer.style.backgroundColor = "rgb(0 0 0)"

                modalContainer.append(this.modal()); // Append modal body to container
                closeWaitBox(); // Close any loading/wait box
                
                return modalContainer
            },
            isNew: function(){
                return this.me._config.action == 'New' ? true : false
            },
            isView: function(){
                return this.me._config.action == 'Open' ? true : false
            },
            isEdit: function(){
                return this.me._config.action == 'Edit' ? true : false
            },
            onShow: function(){
                let form = document.querySelector(`#${this.ids.form}`) || this.getMasterForm()
                let selfForm = this

                if(this.me._config.action == 'Open'){
                    this.loadMasterform(form, false, function(){
                        selfForm.setReadOnly(form, true)
                    })
                }
                else if(this.me._config.action == 'New'){
                    selfForm.toggleAllbutton()
                    document.querySelector(`#${this.ids.toolbarIds.saveButton}`).style.display = "block"
                    document.querySelector(`#${this.ids.toolbarIds.cancelButton}`).style.display = "block"
                }
            },
            onNew: function(form){
                // let fields = form.querySelectorAll("input, select, textarea")

                // let isValid = true;
                // let errors = [];

                // fields.forEach(field =>{
                //     if (field.hasAttribute("required")) {
                //         let isFieldValid = this.onValidateForm(field);
                //         if (!isFieldValid) {
                //             isValid = false

                //             let label = form.querySelector(`label[for="${field.id}"]`)
                //             let labelText = label ? label.textContent.trim() : "This field"
                //             errors.push(labelText)
                //         }
                //     }
                // })

                // if (isValid){
                //     confirmationModal()
                // }
                // else{
                //     console.log(errors)
                //     confirmationModal("Validation Error", "Please fill all required fields: <br>" + errors.join(", "), "error")
                // }
            },
            onSave: function(dataform){
                try {
                    let form = new FormData(dataform)
                
                    for(const [key, val] of form.entries()){
                        
                    }
                } catch (error) {
                    console.log(error)
                }
            },
            onValidateForm: function(field){
                let value = field.value.trim() // Trim whitespace
                let isValid = true

                if (field.tagName.toLowerCase() === "select") {
                    if (value === "" || value === "-1") { // Check if select value is empty
                        isValid = false
                    }
                } else if (!value) { // Check if input or textarea is empty
                    isValid = false
                }

                return isValid
            },
            loadMasterform: function(form, isNavigate, callback){
                try {
                    if(this.me._config.Id !== undefined){
                        showWaitBox('Getting record...')
                        webix.ajax().post(self._config.loadUrl, {id: this.me._config.Id},{
                            success: function(text, data){
                                try {
                                    let resp = data.json()

                                    if(resp['error_message'].length > 0){
                                        errorMessageBox('error loading')
                                        closeWaitBox()
                                    }

                                    resp['record'].forEach((obj)=>{
                                        for(const [key, val] of Object.entries(obj)){
                                            let field = form.querySelector(`[name="${key}"]`)

                                            if(field == null) continue
                                            
                                            if(field.tagName === "INPUT" || field.tagName === "TEXTAREA"){
                                                field.value = val
                                            }

                                            if(field.tagName == "SELECT"){
                                                for(let options of field.options){
                                                    if(parseInt(options.value) == val) {
                                                        options.selected = true;
                                                        break;
                                                    }
                                                }

                                            }
                                        }
                                    })

                                    closeWaitBox()

                                    if(callback) callback()
                                } 
                                catch (err) {
                                    console.log(err)
                                }
                            }
                        })
                    }
                } 
                catch (err) {
                    console.log(err)
                }
            },
            setReadOnly: function(form, isOpen){
                try {
                    if(isOpen){
                        let elementTags = form.querySelectorAll("input, select, textarea")
                    
                        elementTags.forEach(elementTag =>{
                            if (elementTag.tagName === "INPUT" || elementTag.tagName === "TEXTAREA") {
                                elementTag.readOnly = true // Make text fields and textareas read-only
                            }
                            if (elementTag.tagName === "SELECT") {
                                elementTag.disabled = true; // Disable select dropdown
                                elementTag.style.backgroundColor = "#fff"
                            }
                        })
                    }
                    else{
                        let elementTags = form.querySelectorAll("input, select, textarea")
                    
                        elementTags.forEach(elementTag =>{
                            if (elementTag.tagName === "INPUT" || elementTag.tagName === "TEXTAREA") {
                                elementTag.readOnly = false // Make text fields and textareas read-only
                                elementTag.value = ""
                            }
                            if (elementTag.tagName === "SELECT") {
                                elementTag.disabled = false; // Disable select dropdown
                                elementTag.style.backgroundColor = "#fff"
                                elementTag.value = "-1"
                            }
                        })
                    }
                } catch (err) {
                    console.log(err)
                }
            },
            toggleAllbutton: function(){
                document.querySelector(`#${this.ids.toolbarIds.newButton}`).style.display = "none"
                document.querySelector(`#${this.ids.toolbarIds.editButton}`).style.display = "none"
                document.querySelector(`#${this.ids.toolbarIds.saveButton}`).style.display = "none"
                document.querySelector(`#${this.ids.toolbarIds.cancelButton}`).style.display = "none"
            },
            getMasterForm: function(){
                return document.querySelector(`#${this.ids.form}`)
            },
            init: function(){
                document.body.append(this.modalContainer())
                this.onShow()
                return 
            },
            getForm: function() {
                return this.init()
            }
        };
    
        return form;
    };
    

    form.prototype.getForm = () =>{
        return this.baseClass().getForm()
    }
    return form
})