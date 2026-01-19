let currentProgress = 0;
let interval;
let timeCountIsOn = 0
let updateTimeout

const timeCount = function() {
    currentProgress += 1;

    interval = setTimeout(function() {
        timeCount();
    }, 20);

    if (currentProgress === 99) {
        clearTimeout(interval);
        timeCountIsOn = 0;
    }
}

const showWaitBox = function (str) {
    // Check if the container already exists
    let container = document.getElementById("container");
    if (!container) {
        // Create a container if it doesn't exist
        container = document.createElement("div");
        container.id = "container";
        document.body.appendChild(container);
    }

    // Ensure the container is visible
    container.style.display = "block";

    // Check if the waitbox already exists
    let waitbox = document.getElementById("waitbox");
    if (waitbox) {
        const textLoading = document.getElementById("waitbox-text")
        textLoading.innerHTML = str
        return; // Exit after setting up the delayed update
    }

    // Create the waitbox
    waitbox = document.createElement("div");
    waitbox.id = "waitbox";
    waitbox.style.position = "fixed";
    waitbox.style.top = "0";
    waitbox.style.left = "0";
    waitbox.style.width = "100vw";
    waitbox.style.height = "100vh";
    waitbox.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
    waitbox.style.display = "flex";
    waitbox.style.alignItems = "center";
    waitbox.style.justifyContent = "center";
    waitbox.style.zIndex = "9999";

    // Create the loading content container
    let loadingContent = document.createElement("div");
    loadingContent.id = "waitbox-content";
    loadingContent.style.textAlign = "center";
    loadingContent.style.padding = "20px";
    loadingContent.style.backgroundColor = "rgba(0, 0, 0, 0.8)";
    loadingContent.style.color = "white";
    loadingContent.style.borderRadius = "5px";

    // Add the Bootstrap spinner
    let spinner = document.createElement("div");
    spinner.className = "spinner-border text-light";
    spinner.setAttribute("role", "status");

    // Add screen-reader only text for accessibility
    let spinnerText = document.createElement("span");
    spinnerText.className = "sr-only";
    spinner.appendChild(spinnerText);

    // Add the loading message
    let textLoading = document.createElement("div");
    textLoading.id = "waitbox-text";
    textLoading.style.marginTop = "10px";
    textLoading.style.fontSize = "15px";
    textLoading.style.fontWeight = "bold";
    textLoading.innerHTML = str || "Loading...";

    // Append spinner and text to the content container
    loadingContent.appendChild(spinner);
    loadingContent.appendChild(textLoading);

    // Append the content container to the waitbox
    waitbox.appendChild(loadingContent);

    // Add the waitbox to the container
    container.appendChild(waitbox);

    // Start the time counter if not already running
    if (!timeCountIsOn) {
        timeCountIsOn = 1;
        timeCount();
    }
};

const closeWaitBox = function () {
    const container = document.getElementById("container");
    if (container) {
        clearTimeout(interval);
        clearTimeout(updateTimeout)
        currentProgress = 0;
        timeCountIsOn = 0;
        document.querySelector("#waitbox-text").innerHTML = ""
        container.style.display = "none"
    }
};

const errorMessageBox = function(error_message) {
    if (!document.getElementById('errorbox')) {
        // Create overlay
        const errorbox = document.createElement('div');
        errorbox.id = 'errorbox';
        errorbox.style.position = 'fixed';
        errorbox.style.top = '0';
        errorbox.style.left = '0';
        errorbox.style.width = '100vw';
        errorbox.style.height = '100vh';
        errorbox.style.backgroundColor = 'rgba(0, 0, 0, 0.6)';
        errorbox.style.display = 'flex';
        errorbox.style.alignItems = 'center';
        errorbox.style.justifyContent = 'center';
        errorbox.style.zIndex = '9999';

        // Create message box container
        const messageContainer = document.createElement('div');
        messageContainer.style.width = '250px';
        messageContainer.style.height = '100px'
        messageContainer.style.padding = '20px';
        messageContainer.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
        messageContainer.style.color = '#333';
        messageContainer.style.fontSize = '15px';
        messageContainer.style.fontWeight = 'bold';
        messageContainer.style.borderRadius = '5px';
        messageContainer.style.textAlign = 'center';
        messageContainer.style.position = 'relative';

        // Add red bar at the top
        const redBar = document.createElement('div');
        redBar.style.backgroundColor = 'red';
        redBar.style.height = '5px';
        redBar.style.width = '100%';
        redBar.style.position = 'absolute';
        redBar.style.top = '0';
        redBar.style.left = '0';
        redBar.style.borderTopLeftRadius = '5px';
        redBar.style.borderTopRightRadius = '5px';

        // Create error message text
        const messageText = document.createElement('div');
        messageText.innerText = error_message;
        messageText.style.marginBottom = '20px';
        messageText.style.marginTop = '-5px';

        // Create OK button
        const okButton = document.createElement('button');
        okButton.innerText = 'OK';
        okButton.style.padding = '5px 20px';
        okButton.style.backgroundColor = '#007bff';
        okButton.style.color = 'white';
        okButton.style.border = 'none';
        okButton.style.borderRadius = '5px';
        okButton.style.cursor = 'pointer';
        okButton.style.marginTop = '-20px'

        // Add event to close the error box
        okButton.addEventListener('click', () => {
            document.body.removeChild(errorbox);
        });

        // Append red bar, message, and button to container
        messageContainer.appendChild(redBar);
        messageContainer.appendChild(messageText);
        messageContainer.appendChild(okButton);

        // Append container to overlay
        errorbox.appendChild(messageContainer);

        // Append overlay to body
        return document.body.appendChild(errorbox);
    }
}

const loadMasterform = function(formConfig){
    try {
        require([formConfig.view], function(masterForm){
            let form = new masterForm(formConfig)
            form.getForm()

        })
    } 
    catch (err) {
        
    }
}
