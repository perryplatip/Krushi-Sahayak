import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { submitApplicationToBlockchain } from '@/lib/blockchain';

export async function POST(req: Request) {
    try {
        const { farmerId, schemeId, submittedData } = await req.json();

        if (!farmerId || !schemeId) {
            return NextResponse.json({ error: 'Missing farmerId or schemeId' }, { status: 400 });
        }

        // 1. Save to Supabase
        const { data: appData, error: dbError } = await supabase
            .from('applications')
            .insert([{
                farmer_id: farmerId,
                scheme_id: schemeId,
                status: 'Pending',
                submitted_data: submittedData,
            }])
            .select()
            .single();

        if (dbError) {
            console.error('Supabase DB Error:', dbError);
            return NextResponse.json({ error: 'Failed to save to database' }, { status: 500 });
        }

        const applicationId = appData.id;

        // 2. Save securely to Blockchain for Immutable Tracking
        let bcResult = null;
        try {
            bcResult = await submitApplicationToBlockchain(
                applicationId,
                schemeId,
                farmerId,
                'Pending',
                submittedData || {}
            );
        } catch (bcError) {
            console.error("Non-fatal Blockchain Error:", bcError);
        }

        // Update submitted data in Supabase with the tx_hash if successful
        if (bcResult?.transactionHash) {
            try {
                const updatedData = { ...submittedData, tx_hash: bcResult.transactionHash };
                await supabase
                    .from('applications')
                    .update({ submitted_data: updatedData })
                    .eq('id', applicationId);
            } catch (dbUpdateError) {
                console.error("Failed to update Supabase with tx_hash:", dbUpdateError);
            }
        }

        return NextResponse.json({
            message: 'Application submitted successfully',
            applicationId: applicationId,
            blockchainTx: bcResult?.transactionHash || null,
            applicationHash: bcResult?.applicationHash || null
        }, { status: 201 });

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
