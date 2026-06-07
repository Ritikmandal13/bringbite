import { Request, Response } from 'express';
import prisma from '../../../config/database';

class SettingsController {
  /**
   * Get all global settings
   */
  async getAllSettings(req: Request, res: Response) {
    try {
      const settings = await prisma.global_settings.findMany();

      
      // Convert array to object for easier frontend use
      const settingsMap = settings.reduce((acc: any, setting) => {
        acc[setting.key] = setting.value;
        return acc;
      }, {});

      res.json({
        success: true,
        data: settingsMap
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch settings',
        error: error.message
      });
    }
  }

  /**
   * Update or create a list of settings
   */
  async updateSettings(req: Request, res: Response) {
    try {
      const { settings } = req.body; // Expecting { "key1": "val1", "key2": "val2" }

      if (!settings || typeof settings !== 'object') {
        return res.status(400).json({
          success: false,
          message: 'Invalid settings format'
        });
      }

      const updatePromises = Object.entries(settings).map(([key, value]) => {
        return prisma.global_settings.upsert({

          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) }
        });
      });

      await Promise.all(updatePromises);

      res.json({
        success: true,
        message: 'Settings updated successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to update settings',
        error: error.message
      });
    }
  }

  /**
   * Get a specific setting by key
   */
  async getSettingByKey(req: Request, res: Response) {
    try {
      const { key } = req.params;
      const setting = await prisma.global_settings.findUnique({

        where: { key: key as string }
      });

      if (!setting) {
        return res.status(404).json({
          success: false,
          message: `Setting with key '${key}' not found`
        });
      }

      res.json({
        success: true,
        data: setting
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch setting',
        error: error.message
      });
    }
  }
}

export default new SettingsController();
