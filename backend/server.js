import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";


dotenv.config();


const app = express();


app.use(cors());

app.use(express.json());



// ================= PATH =================


const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);



// ================= MUSIC FILES =================


app.use(

"/music",

express.static(
path.join(__dirname,"../music")
)

);




// ================= DATABASE =================


mongoose.connect(
process.env.MONGO_URL
)

.then(()=>{

console.log("✅ MongoDB Connected");

})

.catch(err=>{

console.log(
"❌ MongoDB Error",
err.message
);

});




// ================= MODELS =================



const User = mongoose.model(

"User",

new mongoose.Schema({

username:String,

password:String

})

);




const Music = mongoose.model(

"Music",

new mongoose.Schema({

title:String,

category:String,

mood:String,

lyrics:String,

creator:String,

file:String,


favorite:{

type:Boolean,

default:false

},


plays:{

type:Number,

default:0

},


downloads:{

type:Number,

default:0

},


recentlyPlayed:{

type:Boolean,

default:false

}


},

{

timestamps:true

})

);





// ================= LOGIN =================



app.post(
"/api/login",

async(req,res)=>{


try{


const {

username,

password

}=req.body;




let user =
await User.findOne({
username
});




if(!user){


const hash =
await bcrypt.hash(
password,
10
);



user =
await User.create({

username,

password:hash

});


}




const token =
jwt.sign(

{
id:user._id
},

process.env.JWT_SECRET ||
"music-secret",

{

expiresIn:"365d"

}

);




res.json({

success:true,

token,

username

});



}

catch(err){


res.status(500).json({

success:false,

message:err.message

});


}


}

);







// ================= GET MUSIC =================


app.get(

"/api/music",

async(req,res)=>{


const data =
await Music.find()
.sort({
createdAt:-1
});


res.json(data);


}

);






// ================= ADD MUSIC =================



app.post(

"/api/music",

async(req,res)=>{


try{


const {

title,

category,

mood,

lyrics,

creator

}=req.body;



let file="lofi.mp3";



if(category==="Rock")
file="rock.mp3";


if(category==="Chill")
file="chill.mp3";


if(category==="Workout")
file="edm.mp3";


if(category==="Sleep")
file="relax.mp3";


if(category==="Classical")
file="classical.mp3";



if(mood==="Dark")
file="horror.mp3";


if(mood==="Focus")
file="piano.mp3";


if(mood==="Party")
file="edm.mp3";


if(mood==="Relax")
file="jazz.mp3";




const music =

await Music.create({

title,

category,

mood,

lyrics,

creator,

file

});




res.json(music);



}

catch(err){


res.status(500).json({

message:err.message

});


}


}

);







// ================= FAVORITE =================



app.put(

"/api/favorite/:id",

async(req,res)=>{


const music =
await Music.findById(
req.params.id
);


music.favorite =
!music.favorite;


await music.save();



res.json(music);


}

);






// ================= PLAY =================



app.put(

"/api/play/:id",

async(req,res)=>{


const music =
await Music.findById(
req.params.id
);


music.plays++;

music.recentlyPlayed=true;



await music.save();


res.json(music);



}

);







// ================= DOWNLOAD =================


app.put(

"/api/download/:id",

async(req,res)=>{


const music =
await Music.findById(
req.params.id
);


music.downloads++;


await music.save();


res.json(music);



}

);







// ================= DELETE =================


app.delete(

"/api/music/:id",

async(req,res)=>{


await Music.findByIdAndDelete(
req.params.id
);


res.json({

success:true

});


}

);







// ================= FAVORITES =================


app.get(

"/api/favorites",

async(req,res)=>{


const data =
await Music.find({

favorite:true

});


res.json(data);


}

);






// ================= RECENT =================


app.get(

"/api/recent",

async(req,res)=>{


const data =
await Music.find({

recentlyPlayed:true

});


res.json(data);


}

);







// ================= TRENDING =================


app.get(

"/api/trending",

async(req,res)=>{


const data =
await Music.find()

.sort({

plays:-1

})

.limit(5);



res.json(data);



}

);






// ================= CATEGORY =================



app.get(

"/api/category/:name",

async(req,res)=>{


const data =
await Music.find({

category:req.params.name

});


res.json(data);



}

);







// ================= SEARCH =================



app.get(

"/api/search/:text",

async(req,res)=>{


const data =
await Music.find({

title:{

$regex:req.params.text,

$options:"i"

}

});


res.json(data);



}

);






// ================= SERVER =================


const PORT = 5000;


app.listen(

PORT,

()=>{


console.log(
"🚀 Server running on http://localhost:5000"
);


}

);