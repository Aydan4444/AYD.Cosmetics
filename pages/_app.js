import React from 'react';
import Head from 'next/head';
import '../styles/globals.css';
import '../styles/cart.css';
import Layout from '../components/Layout';
import MotionProvider from '../components/MotionProvider';
import { StockProvider } from '../components/StockProvider';
import { CartProvider } from '../components/CartProvider';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap"
          rel="stylesheet"
        />
      </Head>
      <StockProvider>
        <CartProvider>
          <MotionProvider>
            <Layout>
              <Component {...pageProps} />
            </Layout>
          </MotionProvider>
        </CartProvider>
      </StockProvider>
    </>
  );
}