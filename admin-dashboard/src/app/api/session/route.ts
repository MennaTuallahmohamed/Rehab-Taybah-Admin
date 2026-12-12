import {NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {firebaseLogin} from '@/lib/firebase/authentication';
export async function POST(req:Request){try{if(new URL(req.url).origin!==req.headers.get('origin'))return new NextResponse(null,{status:403});const b=await req.json();const r=await firebaseLogin(String(b.email),String(b.password));if(!r.admin)return new NextResponse(null,{status:403});(await cookies()).set('tyb_owner',r.sessionCookie,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:432000});return NextResponse.json({ok:true});}catch{return new NextResponse(null,{status:401});}}
export async function DELETE(req:Request){if(new URL(req.url).origin!==req.headers.get('origin'))return new NextResponse(null,{status:403});(await cookies()).delete('tyb_owner');return NextResponse.json({ok:true});}
