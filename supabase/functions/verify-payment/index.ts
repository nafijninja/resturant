import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface VerifyPaymentRequest {
  paymentId: string;
  action: 'verify' | 'reject';
  rejectionReason?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify JWT and get user
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (req.method === 'GET') {
      // Get all payments with order details
      const { data: payments, error: paymentsError } = await supabase
        .from('payments')
        .select(`
          *,
          orders (
            id,
            user_id,
            items,
            total,
            shipping_info,
            payment_status,
            order_status,
            created_at
          )
        `)
        .order('created_at', { ascending: false });

      if (paymentsError) {
        console.error('Payments fetch error:', paymentsError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch payments', details: paymentsError.message }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(
        JSON.stringify({ payments }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (req.method === 'POST') {
      const body: VerifyPaymentRequest = await req.json();

      // Validate request
      if (!body.paymentId || !body.action) {
        return new Response(
          JSON.stringify({ error: 'Payment ID and action are required' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      if (!['verify', 'reject'].includes(body.action)) {
        return new Response(
          JSON.stringify({ error: 'Action must be either verify or reject' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      if (body.action === 'reject' && !body.rejectionReason) {
        return new Response(
          JSON.stringify({ error: 'Rejection reason is required when rejecting payment' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Get payment with order
      const { data: payment, error: paymentFetchError } = await supabase
        .from('payments')
        .select('*, orders(*)')
        .eq('id', body.paymentId)
        .single();

      if (paymentFetchError || !payment) {
        return new Response(
          JSON.stringify({ error: 'Payment not found' }),
          {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Update payment status
      const paymentUpdate: any = {
        status: body.action === 'verify' ? 'verified' : 'rejected',
        verified_by: user.id,
        verified_at: new Date().toISOString(),
      };

      if (body.action === 'reject') {
        paymentUpdate.rejection_reason = body.rejectionReason;
      }

      const { error: paymentUpdateError } = await supabase
        .from('payments')
        .update(paymentUpdate)
        .eq('id', body.paymentId);

      if (paymentUpdateError) {
        console.error('Payment update error:', paymentUpdateError);
        return new Response(
          JSON.stringify({ error: 'Failed to update payment', details: paymentUpdateError.message }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Update order status
      const orderUpdate: any = {
        payment_status: body.action === 'verify' ? 'paid' : 'cancelled',
      };

      if (body.action === 'verify') {
        orderUpdate.order_status = 'processing';
      } else {
        orderUpdate.order_status = 'cancelled';
      }

      const { error: orderUpdateError } = await supabase
        .from('orders')
        .update(orderUpdate)
        .eq('id', payment.order_id);

      if (orderUpdateError) {
        console.error('Order update error:', orderUpdateError);
        return new Response(
          JSON.stringify({ error: 'Failed to update order', details: orderUpdateError.message }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: `Payment ${body.action === 'verify' ? 'verified' : 'rejected'} successfully`,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Verify payment error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});