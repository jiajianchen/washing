/*   if (document.getElementById("test"))
  document.getElementById("test").style.display = "none";
if (document.getElementById("test1"))
  document.getElementById("test1").style.display = "none";  */
   function tvLogger(tvData) {
  if (document.getElementById("test"))
    document.getElementById("test").innerHTML = "<p>" + tvData + "</p>";
}
function tvLogger1(tvData) {
  if (document.getElementById("test1"))
    document.getElementById("test1").innerHTML = "<p>" + tvData + "</p>";
}    
//console.log = function() {};
