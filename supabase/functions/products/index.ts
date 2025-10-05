import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface Product {
  id?: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  is_available?: boolean;
  is_featured?: boolean;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "No authorization header" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid token" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const url = new URL(req.url);
    const pathParts = url.pathname.split("/").filter(Boolean);
    const productId = pathParts[pathParts.length - 1] !== "products" ? pathParts[pathParts.length - 1] : null;

    // GET /api/products - List all products
    if (req.method === "GET" && !productId) {
      const { data: products, error } = await supabase
        .from("products")
        .select(`
          id,
          name,
          category_id,
          description,
          price,
          image_url,
          is_available,
          is_featured,
          categories(name)
        `)
        .order("created_at", { ascending: false });

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const formattedProducts = products.map(p => ({
        _id: p.id,
        name: p.name,
        category: (p.categories as any)?.name || "Unknown",
        description: p.description,
        price: parseFloat(p.price),
        image: p.image_url,
        stock: p.is_available ? 100 : 0,
      }));

      return new Response(
        JSON.stringify(formattedProducts),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check if user is admin for write operations
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Unauthorized. Admin access required." }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // POST /api/products - Create new product (admin only)
    if (req.method === "POST") {
      const body = await req.json();
      const { name, category_id, description, price, image_url, is_available, is_featured } = body;

      // Validation
      if (!name || !category_id || !description || price === undefined) {
        return new Response(
          JSON.stringify({ error: "Missing required fields: name, category_id, description, price" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      if (typeof price !== "number" || price < 0) {
        return new Response(
          JSON.stringify({ error: "Price must be a positive number" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const { data: product, error } = await supabase
        .from("products")
        .insert([{
          name,
          category_id,
          description,
          price,
          image_url: image_url || null,
          is_available: is_available !== undefined ? is_available : true,
          is_featured: is_featured !== undefined ? is_featured : false,
        }])
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(
        JSON.stringify({ message: "Product created successfully", product }),
        {
          status: 201,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // PUT /api/products/:id - Update product (admin only)
    if (req.method === "PUT" && productId) {
      const body = await req.json();
      const { name, category_id, description, price, image_url, is_available, is_featured } = body;

      // Validation
      if (price !== undefined && (typeof price !== "number" || price < 0)) {
        return new Response(
          JSON.stringify({ error: "Price must be a positive number" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (category_id !== undefined) updateData.category_id = category_id;
      if (description !== undefined) updateData.description = description;
      if (price !== undefined) updateData.price = price;
      if (image_url !== undefined) updateData.image_url = image_url;
      if (is_available !== undefined) updateData.is_available = is_available;
      if (is_featured !== undefined) updateData.is_featured = is_featured;
      updateData.updated_at = new Date().toISOString();

      const { data: product, error } = await supabase
        .from("products")
        .update(updateData)
        .eq("id", productId)
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      if (!product) {
        return new Response(
          JSON.stringify({ error: "Product not found" }),
          {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(
        JSON.stringify({ message: "Product updated successfully", product }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // DELETE /api/products/:id - Delete product (admin only)
    if (req.method === "DELETE" && productId) {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(
        JSON.stringify({ message: "Product deleted successfully" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});