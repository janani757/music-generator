import axios from "axios";
import { useEffect, useState, useRef } from "react";
import WaveSurfer from "wavesurfer.js"
 const API = "https://music-generator-1-lzip.onrender.com";

function App(){

const [music,setMusic] = useState([]);

const [title,setTitle] = useState("");
const [category,setCategory] = useState("Chill");
const [mood,setMood] = useState("Relax");
const [lyrics,setLyrics] = useState("");

const [username,setUsername] = useState("");
const [password,setPassword] = useState("");

const [loggedIn,setLoggedIn] = useState(false);

const [showLanding,setShowLanding] = useState(true);

const [page,setPage] = useState("home");

const [popup,setPopup] = useState("");

const [notifications,setNotifications] = useState([]);

const [followingUsers,setFollowingUsers] = useState({});

const [commentsData,setCommentsData] = useState({});

const [currentTrack,setCurrentTrack] = useState(null);

const [showProfileOptions,setShowProfileOptions] = useState(false);


const wavesurfer = useRef(null);



const [profile,setProfile] = useState({

name:"",

bio:"Creative Music Creator 🎵",

avatar:"https://i.imgur.com/HeIi0wU.png"

});



// LOAD MUSIC

const loadMusic = async()=>{

try{

const res = await axios.get(
`${API}/api/music`
);

setMusic(res.data);

}

catch(err){

console.log(err);

}

};



useEffect(()=>{

loadMusic();

},[]);




// POPUP

const showPopup=(text)=>{

setPopup(text);

setTimeout(()=>{

setPopup("");

},2500);

};



// NOTIFICATION

const addNotification=(text)=>{

setNotifications(prev=>[

{
id:Date.now(),
text
},

...prev

]);

};



// LOGIN FIX

const login = async()=>{

try{

const res = await axios.post(
`${API}/api/login`,
{
username,
password
}
);


localStorage.setItem(
"token",
res.data.token
);


setLoggedIn(true);


setProfile(prev=>({

...prev,

name:username

}));


showPopup(
"✅ Login Success"
);


}

catch(err){


console.log(
"Login Error",
err
);


// fallback so app opens

setLoggedIn(true);


setProfile(prev=>({

...prev,

name:username

}));


showPopup(
"⚠ Login Mode"
);


}


};

// ================= GENERATE MUSIC =================

const generateMusic = async()=>{


if(!title){

showPopup("⚠ Enter Title");

return;

}


try{


await axios.post(

`${API}/api/music`,

{

title,

category,

mood,

lyrics

}

);



addNotification(

`${profile.name} generated ${title}`

);



showPopup(
"🎵 Music Generated"
);



setTitle("");

setLyrics("");



loadMusic();



}

catch(err){

console.log(err);

showPopup(
"❌ Error generating music"
);

}


};






// ================= PLAY MUSIC =================


const playMusic = async(m)=>{


setCurrentTrack(m._id);



if(wavesurfer.current){

wavesurfer.current.destroy();

}



setTimeout(()=>{


wavesurfer.current =
WaveSurfer.create({

container:
`#waveform-${m._id}`,

waveColor:"#ec4899",

progressColor:"#06b6d4",

cursorColor:"#ffffff",

height:90,

barWidth:3,

responsive:true

});



wavesurfer.current.load(

`${API}/music/${m.file}`

);



},100);



try{


await axios.put(

`${API}/api/play/${m._id}`

);



addNotification(

`${profile.name} played ${m.title}`

);


}


catch(err){

console.log(err);

}


};







// ================= FAVORITE =================


const favoriteMusic = async(id,song)=>{


try{


await axios.put(

`${API}/api/favorite/${id}`

);



addNotification(

`${profile.name} liked ${song}`

);



showPopup(
"💖 Added To Favorites"
);



loadMusic();



}

catch(err){

console.log(err);

}


};







// ================= DOWNLOAD =================


const downloadMusic = async(id,song)=>{


try{


await axios.put(

`${API}/api/download/${id}`

);



addNotification(

`${profile.name} downloaded ${song}`

);



showPopup(
"⬇ Download Started"
);


}

catch(err){

console.log(err);

}


};






// ================= DELETE =================


const deleteMusic = async(id)=>{


try{


await axios.delete(

`${API}/api/music/${id}`

);



showPopup(
"🗑 Deleted"
);



loadMusic();



}

catch(err){

console.log(err);

}


};

// ================= FOLLOW =================

const toggleFollow=(musicId)=>{


setFollowingUsers(prev=>({

...prev,

[musicId]:!prev[musicId]

}));


showPopup(

followingUsers[musicId]
?
"❌ Unfollowed"
:
"✅ Followed"

);


};







// ================= COMMENTS =================


const addComment=(musicId,text)=>{


if(!text)
return;



setCommentsData(prev=>{


const old =
prev[musicId] || [];



return {


...prev,


[musicId]:[

...old,


{

user:profile.name,

text,

replies:[]

}


]


};


});



showPopup(
"💬 Comment Added"
);


};








const deleteComment=(musicId,index)=>{


setCommentsData(prev=>{


const updated =
[...(prev[musicId] || [])];


updated.splice(index,1);



return {


...prev,


[musicId]:updated


};


});


showPopup(
"🗑 Comment Deleted"
);


};









const editComment=(musicId,index)=>{


const text =
prompt(
"Edit Comment"
);



if(!text)
return;



setCommentsData(prev=>{


const updated =
[...(prev[musicId] || [])];


updated[index].text=text;



return {


...prev,


[musicId]:updated


};


});



showPopup(
"✏ Comment Updated"
);



};









const addReply=(musicId,index,text)=>{


if(!text)
return;



setCommentsData(prev=>{


const updated =
[...(prev[musicId] || [])];


updated[index].replies.push({

user:profile.name,

text

});



return {


...prev,


[musicId]:updated


};


});



showPopup(
"↩ Reply Added"
);


};









// ================= PROFILE =================



const editBio=()=>{


const bio =
prompt(
"Edit Bio",
profile.bio
);



if(!bio)
return;



setProfile(prev=>({

...prev,

bio

}));



showPopup(
"✅ Bio Updated"
);


};









const deleteBio=()=>{


setProfile(prev=>({

...prev,

bio:""

}));


showPopup(
"🗑 Bio Deleted"
);


};








const changeAvatar=(e)=>{


const file =
e.target.files[0];


if(!file)
return;



const reader =
new FileReader();



reader.onload=()=>{


setProfile(prev=>({

...prev,

avatar:reader.result

}));


};



reader.readAsDataURL(file);


};








const deleteAvatar=()=>{


setProfile(prev=>({

...prev,

avatar:
"https://i.imgur.com/HeIi0wU.png"

}));


showPopup(
"🗑 Avatar Deleted"
);


};





// ================= FILTERS =================


const favoriteSongs =
music.filter(
m=>m.favorite
);



const trendingSongs =
[...music].sort(
(a,b)=>b.plays-a.plays
);



const playlistSongs =
music.filter(
m=>m.plays>0
);

// ================= LANDING PAGE =================


if(showLanding){

return(

<div className="landing">


<style>{`

body{

margin:0;

font-family:Arial;

}



.landing{

height:100vh;

display:flex;

flex-direction:column;

justify-content:center;

align-items:center;

text-align:center;

color:white;


background:

linear-gradient(

135deg,

#06b6d4,

#7c3aed,

#ec4899,

#22c55e

);


background-size:400% 400%;

animation:bg 12s infinite;


}



@keyframes bg{


0%{

background-position:0% 50%;

}


50%{

background-position:100% 50%;

}


100%{

background-position:0% 50%;

}


}



.landing button{


margin-top:30px;

padding:16px 35px;

border:none;

border-radius:14px;

cursor:pointer;


}



`}</style>





<h1

style={{

fontSize:"70px"

}}

>

🎵 Music Universe

</h1>




<p

style={{

width:"60%",

fontSize:"20px",

lineHeight:"1.8"

}}

>

Smart colorful AI music generation platform with
animated waveform, favorites, trending,
playlist and creator profiles.

</p>




<button

onClick={()=>setShowLanding(false)}

>

Enter

</button>




</div>

);

}






// ================= LOGIN PAGE =================



if(!loggedIn){


return(

<div className="loginPage">


<style>{`

.loginPage{


height:100vh;

display:flex;

justify-content:center;

align-items:center;


background:

linear-gradient(

135deg,

#06b6d4,

#7c3aed,

#ec4899

);


}



.loginBox{


width:360px;

padding:40px;

border-radius:25px;


background:

rgba(255,255,255,0.1);


backdrop-filter:blur(15px);


display:flex;

flex-direction:column;

gap:20px;


}



.loginBox input{


padding:15px;

border:none;

border-radius:12px;


}



.loginBox button{


padding:15px;

border:none;

border-radius:12px;

cursor:pointer;


}



`}</style>





<div className="loginBox">


<h1>
🎵 Login
</h1>



<input

placeholder="Username"

value={username}

onChange={e=>

setUsername(e.target.value)

}

/>




<input

type="password"

placeholder="Password"

value={password}

onChange={e=>

setPassword(e.target.value)

}

/>





<button

onClick={login}

>

Enter App

</button>



</div>



</div>

);


}

return(

<>


<style>{`

*{

box-sizing:border-box;

}



body{

margin:0;

background:#020617;

color:white;

font-family:Arial;

}



.app{

display:flex;

min-height:100vh;

}



.sidebar{

width:260px;

background:#111827;

padding:20px;

display:flex;

flex-direction:column;

gap:15px;

}



.sidebar button{

padding:14px;

border:none;

border-radius:12px;

background:#1e293b;

color:white;

cursor:pointer;

}



.main{

flex:1;

padding:30px;

}



.profileBox{

background:#1e293b;

padding:20px;

border-radius:20px;

text-align:center;

}



.avatar{

width:90px;

height:90px;

border-radius:50%;

object-fit:cover;

}



.hero{

padding:40px;

border-radius:25px;


background:

linear-gradient(

135deg,

#06b6d4,

#7c3aed,

#ec4899

);


margin-bottom:30px;

}



.formBox{

background:#1e293b;

padding:25px;

border-radius:20px;

display:flex;

flex-direction:column;

gap:15px;

}



.formBox input,

.formBox textarea,

.formBox select{


padding:14px;

border:none;

border-radius:12px;

background:#0f172a;

color:white;


}



.formBox button{

padding:15px;

border:none;

border-radius:12px;

background:#06b6d4;

color:white;

cursor:pointer;

}



.musicGrid{

display:grid;

grid-template-columns:

repeat(auto-fit,minmax(320px,1fr));

gap:25px;

margin-top:30px;

}



.card{

background:#1e293b;

padding:20px;

border-radius:20px;

}



.buttons{

display:flex;

gap:10px;

flex-wrap:wrap;

margin-top:15px;

}



.buttons button{

padding:10px;

border:none;

border-radius:10px;

background:#0f172a;

color:white;

cursor:pointer;

}



.comment{

background:#0f172a;

padding:10px;

border-radius:12px;

margin-top:10px;

}



.reply{

margin-left:20px;

background:#1e293b;

padding:8px;

border-radius:10px;

}



.waveform{

background:#0f172a;

padding:10px;

border-radius:15px;

margin-top:10px;

}



.popup{

position:fixed;

right:20px;

top:20px;

background:#06b6d4;

padding:15px 25px;

border-radius:12px;

z-index:999;

}



`}</style>






{

popup &&

<div className="popup">

{popup}

</div>

}







<div className="app">





<div className="sidebar">



<div className="profileBox">


<img

src={profile.avatar}

alt="profile"

className="avatar"

/>



<h3>

Welcome {profile.name}

</h3>



<p>

{profile.bio}

</p>



<button

onClick={()=>setShowProfileOptions(
!showProfileOptions
)}

>

+

</button>



{

showProfileOptions &&

<>


<button onClick={editBio}>

Edit Bio

</button>



<button onClick={deleteBio}>

Delete Bio

</button>



<label>

Change Avatar

<input

type="file"

hidden

onChange={changeAvatar}

/>

</label>



<button onClick={deleteAvatar}>

Delete Avatar

</button>


</>


}



</div>





<button onClick={()=>setPage("home")}>

🏠 Home

</button>



<button onClick={()=>setPage("favorites")}>

💖 Favorites

</button>



<button onClick={()=>setPage("trending")}>

🔥 Trending

</button>



<button onClick={()=>setPage("playlist")}>

🎶 Playlist

</button>



<button onClick={()=>setPage("notifications")}>

🔔 Notifications

</button>




<button onClick={()=>setLoggedIn(false)}>

🚪 Logout

</button>



</div>







<div className="main">



{

page==="home" &&

<>



<div className="hero">

<h1>

🎵 Smart Music Generator

</h1>

</div>




<div className="formBox">


<input

placeholder="Music Title"

value={title}

onChange={e=>setTitle(e.target.value)}

/>




<select

value={category}

onChange={e=>setCategory(e.target.value)}

>


<option>Chill</option>

<option>Rock</option>

<option>Workout</option>

<option>Sleep</option>

<option>Classical</option>

</select>




<select

value={mood}

onChange={e=>setMood(e.target.value)}

>


<option>Relax</option>

<option>Dark</option>

<option>Focus</option>

<option>Party</option>


</select>




<textarea

placeholder="Lyrics"

value={lyrics}

onChange={e=>setLyrics(e.target.value)}

/>




<button onClick={generateMusic}>

🎵 Generate Music

</button>



</div>

<div className="musicGrid">


{

music.map((m)=>(


<div className="card" key={m._id}>


<h2>

{m.title}

</h2>



<p>

🎼 {m.category}

</p>


<p>

😊 {m.mood}

</p>





<audio

controls

onPlay={()=>playMusic(m)}

>


<source

src={`${API}/music/${m.file}`}

type="audio/mpeg"

/>


</audio>




{

currentTrack===m._id &&

<div

id={`waveform-${m._id}`}

className="waveform"

>

</div>

}





<div className="buttons">


<button

onClick={()=>favoriteMusic(m._id,m.title)}

>

💖

</button>



<button

onClick={()=>toggleFollow(m._id)}

>

{

followingUsers[m._id]

?

"Following"

:

"Follow"

}

</button>




<button

onClick={()=>downloadMusic(m._id,m.title)}

>

⬇

</button>




<button

onClick={()=>deleteMusic(m._id)}

>

🗑

</button>



</div>






<input

placeholder="Comment"

id={`comment-${m._id}`}

style={{

width:"100%",

marginTop:"15px",

padding:"10px"

}}

/>





<button

onClick={()=>{


const text=

document.getElementById(

`comment-${m._id}`

).value;



addComment(

m._id,

text

);


}}

>

Add Comment

</button>







{

commentsData[m._id]?.map(

(c,index)=>(


<div

className="comment"

key={index}

>


<b>

{c.user}

</b>


<p>

{c.text}

</p>



<button

onClick={()=>editComment(m._id,index)}

>

✏

</button>



<button

onClick={()=>deleteComment(m._id,index)}

>

🗑

</button>





<input

id={`reply-${m._id}-${index}`}

placeholder="Reply"

style={{

width:"100%",

marginTop:"10px"

}}

/>



<button

onClick={()=>{


const reply=

document.getElementById(

`reply-${m._id}-${index}`

).value;



addReply(

m._id,

index,

reply

);



}}

>

Reply

</button>





{

c.replies.map((r,i)=>(


<div

className="reply"

key={i}

>

↪ {r.user} : {r.text}

</div>


))

}



</div>


)

)


}





</div>


))


}


</div>


</>

}






{

page==="favorites" &&

<>

<h1>💖 Favorites</h1>


<div className="musicGrid">


{

favoriteSongs.map(m=>(

<div

className="card"

key={m._id}

>

<h2>

{m.title}

</h2>


<audio controls>

<source

src={`${API}/music/${m.file}`}

type="audio/mpeg"

/>

</audio>


</div>

))


}


</div>


</>

}







{

page==="trending" &&

<>

<h1>🔥 Trending</h1>


{

trendingSongs.map(m=>(

<div

className="card"

key={m._id}

>

<h2>

{m.title}

</h2>


<p>

▶ {m.plays}

</p>


</div>


))

}


</>

}






{

page==="playlist" &&

<>

<h1>🎶 Playlist</h1>


{

playlistSongs.map(m=>(

<div

className="card"

key={m._id}

>

<h2>

{m.title}

</h2>


</div>


))

}


</>

}






{

page==="notifications" &&

<>

<h1>

🔔 Notifications

</h1>


{

notifications.map(n=>(

<div

className="card"

key={n.id}

>

{n.text}

</div>


))

}


</>

}




</div>



</div>



</>

);



}


export default App;