import{NextResponse}from'next/server';import{clearTokenState}from'../../../../lib/auth';export async function GET(r:Request){clearTokenState();return NextResponse.redirect(new URL('/',r.url))}
