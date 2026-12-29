////////////
// Network Settings
//const serverIp      = 'waww.up.railway.app';
const serverIp      = '127.0.0.1';
const serverPort    = '3000';
const local         = true;   // true if running locally, false
                              // if running on remote server

// Global variables here. ---->

// Initialize GUI related variables
let gui         = null;
let button      = null;

let writeBox = null;
let promptElement = null;
let testValue=-1;
let savedPseudo='';

// Initialize Game related variables
let playerColor;
let playerColorDim;

// <----

function preload() {
  setupClient();
}

function setup() {
  createCanvas(windowWidth*0.5, windowHeight*0.2);

  setPlayerColors();
  setupUI();
} 

function showExample(ex, ID){
	let tempId=0;
	let htmlContent=''
    let exampleList;
	while (ex.slice(tempId).search(/\[/)!=-1){
		htmlContent+='<d>'+ex.slice(tempId,tempId+ex.slice(tempId).search(/\[/))+'</d> ';
		tempId+=ex.slice(tempId).search(/\[/)+1;
		tempFocus=ex.slice(tempId).split(/\]/)[0];
        if (ID==tempFocus.split('|')[0]){
            exampleList=tempFocus.split('|')[1].split('§');
            htmlContent+='<d style="color:red;">'+random(exampleList)+'</d> ';
		}
		else{
            exampleList=tempFocus.split('|')[1].split('§');
            htmlContent+='<d>'+random(exampleList)+'</d> ';
		}
		tempId+=ex.slice(tempId).search(/\]/)+1;
	}
	document.getElementById('Exampleur').innerHTML=htmlContent;
}

// Messages can be sent from a host to all connected clients
function onReceiveData (data) {
    if (data.type === 'buttonHost') {
        testValue=data.testValue;
        if (!writeBox.attributes.getNamedItem("disabled")){
            document.getElementById("story").setAttribute("disabled", "true");
        }
  
        promptElement.innerHTML=data.prompt;
        writeBox.value=null;
        onButtonPress();
        //afficher l'exemple
        showExample(data.exemple, data.exID)
    }
    if (data.type === 'reload' && data.pseudo==writeBox.value && testValue==-1) {
		testValue=data.testValue;
		promptElement.innerHTML=data.prompt;
		writeBox.value=null;
		onButtonPress();		
  }
  if (data.type === 'Restart') {
	testValue=-1;
    promptElement.innerHTML=data.prompt;
    writeBox.value=savedPseudo;
    onButtonPress();
	//afficher l'exemple
	showExample('', 0)
  }
}

////////////
// GUI setup
function setPlayerColors() {
  let hue = random(0, 360);
  colorMode(HSB);
  playerColor = color(hue, 100, 100);
  playerColorDim = color(hue, 100, 75);
  colorMode(RGB);
}

function setupUI() {
  button= document.getElementById("BUTTON")
  button.style="font-size:40px;background:"+playerColorDim+";";
  button.onclick = onButtonPress;
  writeBox= document.getElementById("story");
  writeBox.addEventListener("input", onTextBoxChange);
  promptElement =  document.getElementById("prompt");
  promptElement.innerHTML="Écris ton nom :";
}

////////////
// Input processing

function onButtonPress() {
  let data;
  if (writeBox.attributes.getNamedItem("disabled")){
    data = {
      button: false
    }
    writeBox.removeAttribute("disabled");
    button.innerHTML = "Ready ?";
  }
  else {
    data = {
      button: true,
	  contenu: writeBox.value,
	  reconnectValue: testValue
    }
    document.getElementById("story").setAttribute("disabled", "true");
    button.innerHTML = "Not Ready ?";
  }
	if (testValue==-1){savedPseudo=writeBox.value}
  sendData('button', data);

  
}

function onTextBoxChange(){
  let data = {
    contenu: writeBox.value
  }

  sendData('txtChange', data);
}