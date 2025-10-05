/*
  # Add Reviews System

  ## Overview
  Adding customer reviews and ratings functionality for products.

  ## New Tables
  
  1. **reviews**
     - `id` (uuid, primary key) - Unique identifier for each review
     - `product_id` (uuid, foreign key) - Links to products table
     - `user_id` (uuid, foreign key) - Links to auth.users (reviewer)
     - `rating` (int) - Star rating from 1 to 5
     - `comment` (text) - Review text content
     - `created_at` (timestamptz) - When review was created
     - `updated_at` (timestamptz) - When review was last modified

  ## Security
  - RLS enabled on reviews table
  - Anyone can view reviews (public read)
  - Only authenticated users can create reviews
  - Users can only update/delete their own reviews
  - Admins can manage all reviews

  ## Important Notes
  - Constraint ensures rating is between 1 and 5 stars
  - Users can only review products once (unique constraint)
  - Index on product_id for fast review lookups per product
*/

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  rating int NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(product_id, user_id)
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);

-- Enable RLS
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for reviews
CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Authenticated users can create reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all reviews"
  ON reviews FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );