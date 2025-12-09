function currentTime() {
    let date_time = new Date(); 
    let hh = date_time.getHours();
    let mm = date_time.getMinutes();
    let ss = date_time.getSeconds();
    let session = "AM";
    let dt = ("0" + date_time.getDate()).slice(-2)  + '-' + ("0" + (date_time.getMonth() + 1)).slice(-2) + '-' + date_time.getFullYear();
    // console.log(hh);
    if(hh >= 12){
        session = "PM";
        hh = hh - 12;
    }

    hh = (hh < 10) ? "0" + hh : hh;
    mm = (mm < 10) ? "0" + mm : mm;
    ss = (ss < 10) ? "0" + ss : ss;
    
    let time = hh + ":" + mm + ":" + ss + " " + session + " " + dt;
    document.getElementById("clock").innerHTML= time; 
}
setInterval(function(){ currentTime() }, 1000);
