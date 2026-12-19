import Stripe from "stripe";
import Funding from "../models/Funding.js";

function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured on the server.");
  }
  return new Stripe(key);
}

async function recordSucceededPaymentIntent(paymentIntent, fallbackUser = {}) {
  const amount = Number((paymentIntent.amount_received || paymentIntent.amount) / 100);
  const userName =
    paymentIntent.metadata?.userName || fallbackUser.name || "BloodNest Supporter";
  const userEmail = (
    paymentIntent.metadata?.userEmail ||
    fallbackUser.email ||
    "supporter@bloodnest.org"
  ).toLowerCase();

  const funding = await Funding.findOneAndUpdate(
    { transactionId: paymentIntent.id },
    {
      $setOnInsert: {
        userName,
        userEmail,
        amount,
        fundingDate: new Date(paymentIntent.created * 1000),
        paymentStatus: "paid",
        transactionId: paymentIntent.id,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  return funding;
}

// 1. Create Funding
export const createFunding = async (req, res) => {
  try {
    const { userName, userEmail, amount } = req.body;

    if (!userName || !userEmail || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide user name, email and amount.",
      });
    }

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid number greater than or equal to 1.",
      });
    }

    const funding = await Funding.create({
      userName,
      userEmail,
      amount,
    });

    res.status(201).json({
      success: true,
      message: "Funding created successfully!",
      data: funding,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get All Fundings
export const getAllFundings = async (req, res) => {
  try {
    const fundings = await Funding.find().sort({ fundingDate: -1, createdAt: -1 });
    const totalAmount = fundings.reduce((sum, item) => {
      if (item.paymentStatus === "failed") return sum;
      return sum + (Number(item.amount) || 0);
    }, 0);

    res.status(200).json({
      success: true,
      totalFundings: fundings.length,
      totalAmount,
      data: fundings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get Single Funding
export const getSingleFunding = async (req, res) => {
  try {
    const funding = await Funding.findById(req.params.id);

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: funding,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid Funding ID.",
    });
  }
};

// 4. Update Funding Status
export const updateFundingStatus = async (req, res) => {
  try {
    const { paymentStatus, transactionId } = req.body;

    const allowedStatuses = ["pending", "paid", "failed"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const updateData = { paymentStatus };

    if (transactionId !== undefined) {
      updateData.transactionId = transactionId;
    }

    const funding = await Funding.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Funding status updated successfully!",
      data: funding,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Delete Funding
export const deleteFunding = async (req, res) => {
  try {
    const funding = await Funding.findByIdAndDelete(req.params.id);

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Funding deleted successfully!",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid Funding ID.",
    });
  }
};

// 6. Create Stripe PaymentIntent
export const createPaymentIntent = async (req, res) => {
  try {
    const rawAmount = Number(req.body?.amount);

    if (!Number.isFinite(rawAmount) || rawAmount < 1) {
      return res.status(400).json({
        success: false,
        message: "Funding amount must be at least $1.",
      });
    }

    const stripe = getStripeClient();
    const userName = req.user?.name || req.body?.userName || "BloodNest Donor";
    const userEmail = req.user?.email || req.body?.userEmail || "";

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(rawAmount * 100),
      currency: "usd",
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        userName,
        userEmail,
      },
      description: `BloodNest Organization Funding by ${userName}`,
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Unable to initialize Stripe payment.",
    });
  }
};

// 7. Confirm Stripe Payment & Save Funding Record
export const confirmStripePayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId || typeof paymentIntentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "paymentIntentId is required.",
      });
    }

    const stripe = getStripeClient();
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return res.status(400).json({
        success: false,
        message: `Payment is not completed yet (status: ${paymentIntent.status}).`,
      });
    }

    const funding = await recordSucceededPaymentIntent(paymentIntent, {
      name: req.user?.name,
      email: req.user?.email,
    });

    res.status(201).json({
      success: true,
      message: "Payment verified and funding record saved!",
      data: funding,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to verify Stripe payment.",
    });
  }
};

// 8. Stripe Webhook Handler (Raw Body)
export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return res.status(500).send("STRIPE_WEBHOOK_SECRET is not configured.");
  }

  let event;
  try {
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === "payment_intent.succeeded") {
      const paymentIntent = event.data.object;
      await recordSucceededPaymentIntent(paymentIntent);
    }
    res.status(200).json({ received: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};