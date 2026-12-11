const nodemailer=require('nodemailer');
require("dotenv").config();
const mailSender=async(email,title,body)=>{
  try{
    // Local dev without email settings: print the email instead of sending it
    if(!process.env.MAIL_HOST){
      const text=String(body).replace(/<style[\s\S]*?<\/style>/gi,"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
      console.log(`\n[email not sent: MAIL_HOST not set]\nTo: ${email}\nSubject: ${title}\n${text}\n`);
      return { local:true };
    }
    //Create Transporter
    let transporter=nodemailer.createTransport({
      host:process.env.MAIL_HOST,
      port: process.env.MAIL_PORT,
      auth:{
        user:process.env.MAIL_USER,
        pass:process.env.MAIL_PASS,
      },
    });

    //Send mail
    let info=await transporter.sendMail({
      from: process.env.MAIL_FROM ? `"Confetti" <${process.env.MAIL_FROM}>` : "Confetti",
      to:`${email}`,
      subject:`${title}`,
      html:`${body}`
    });

    return info;
  }
  catch(err){
    console.log(err.message);
  }
}


module.exports=mailSender;