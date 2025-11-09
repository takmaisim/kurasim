import { Request, Response, NextFunction } from 'express';
import Lead from '../models/Lead';
import nodemailer from 'nodemailer';

export const createLead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, phone, company, message, consent, source = 'web' } = req.body;

    if (!consent) {
      res.status(400).json({
        success: false,
        message: 'Consent is required'
      });
      return;
    }

    const lead = await Lead.create({
      name,
      email,
      phone,
      company,
      message,
      consent,
      source
    });

    // Send email notification if SMTP is configured
    if (process.env.SMTP_HOST && process.env.NOTIFICATION_EMAIL) {
      try {
        const transporter = nodemailer.createTransporter({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });

        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: process.env.NOTIFICATION_EMAIL,
          subject: `New Lead from KuraSim: ${name}`,
          html: `
            <h2>New Lead Submission</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
            <p><strong>Company:</strong> ${company || 'Not provided'}</p>
            <p><strong>Source:</strong> ${source}</p>
            <p><strong>Message:</strong> ${message || 'Not provided'}</p>
            <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
          `
        });
      } catch (emailError) {
        console.error('Failed to send lead notification email:', emailError);
        // Don't fail the request if email fails
      }
    }

    res.status(201).json({
      success: true,
      message: 'Lead submitted successfully',
      data: lead
    });
  } catch (error) {
    next(error);
  }
};

export const getLeads = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: leads.length,
      data: leads
    });
  } catch (error) {
    next(error);
  }
};