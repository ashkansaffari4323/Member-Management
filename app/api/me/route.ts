import{NextResponse}from'next/server';import{getTokenState}from'../../../lib/auth';export async function GET(){return NextResponse.json({signedIn:!!getTokenState()})}
