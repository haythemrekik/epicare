import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, message, patient_name } = body;

    if (!phone || !message) {
      return NextResponse.json({ 
        success: false, 
        error: "Le numéro de téléphone et le message sont requis." 
      }, { status: 400 });
    }

    // Logging the WhatsApp delivery log locally for testing
    console.log("=========================================");
    console.log(`📱 [WhatsApp API Gate - Simulation]`);
    console.log(`Destinataire : ${phone} (${patient_name || "Patient"})`);
    console.log(`Message : "${message}"`);
    console.log("=========================================");

    // Simulate server networks latency
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return NextResponse.json({
      success: true,
      message: `Simulation d'envoi WhatsApp réussie vers le numéro ${phone}`,
      simulated_at: new Date().toISOString(),
      provider: "Simulated Twilio/Infobip Gateway"
    });
  } catch (error: any) {
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Erreur interne de simulation." 
    }, { status: 500 });
  }
}
