import { type Profile, type InsertProfile, type QuestGroup, type InsertQuestGroup, type Quest, type InsertQuest, type QuestProgress, type Note, type InsertNote, type SystemSettings, type InsertSystemSettings } from "@shared/schema";
import { db } from "./db";
import { profile, questGroups, quests, questProgress, notes, systemSettings } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  // Single User Profile
  getProfile(): Promise<Profile>;
  updateProfile(profileData: Partial<Profile>): Promise<Profile>;

  // Quest Groups
  getAllQuestGroups(): Promise<QuestGroup[]>;
  getQuestGroup(id: string): Promise<QuestGroup | undefined>;
  createQuestGroup(group: InsertQuestGroup): Promise<QuestGroup>;
  updateQuestGroup(id: string, group: Partial<QuestGroup>): Promise<QuestGroup | undefined>;
  deleteQuestGroup(id: string): Promise<boolean>;

  // Quests
  getQuestsByGroupId(groupId: string): Promise<Quest[]>;
  getAllQuests(): Promise<Quest[]>;
  getQuest(id: string): Promise<Quest | undefined>;
  createQuest(quest: InsertQuest): Promise<Quest>;
  updateQuest(id: string, quest: Partial<Quest>): Promise<Quest | undefined>;
  deleteQuest(id: string): Promise<boolean>;

  // Quest Progress
  getAllQuestProgress(): Promise<QuestProgress[]>;
  getQuestProgress(questId: string): Promise<QuestProgress | undefined>;
  completeQuest(questId: string): Promise<QuestProgress>;
  cancelQuestCompletion(questId: string): Promise<QuestProgress>;
  archiveQuest(questId: string, reason: string): Promise<QuestProgress>;
  restoreQuestFromArchive(questId: string): Promise<QuestProgress>;
  deleteArchivedQuest(questId: string): Promise<boolean>;

  // Notes
  getAllNotes(): Promise<Note[]>;
  getNote(id: string): Promise<Note | undefined>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, note: Partial<Note>): Promise<Note | undefined>;
  deleteNote(id: string): Promise<boolean>;

  // System Settings
  getSystemSettings(): Promise<SystemSettings>;
  updateSystemSettings(settings: Partial<SystemSettings>): Promise<SystemSettings>;

  // Recurring Quests
  checkAndProcessRecurringQuests(): Promise<number>;

  // Expired Quests Management
  getExpiredQuests(): Promise<Quest[]>;
  handleExpiredQuest(questId: string): Promise<void>;
  checkAndProcessExpiredQuests(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  
  // Single User Profile
  async getProfile(): Promise<Profile> {
    try {
      const profiles = await db.select().from(profile).limit(1);
      
      if (profiles.length === 0) {
        // Create default profile if none exists
        const defaultProfile: InsertProfile = {
          level: 1,
          xp: 0,
          availablePoints: 0,
          attributes: {
            physique: 10,
            mental: 10,
            success: 10,
            social: 10,
            skills: 10
          }
        };
        
        const [newProfile] = await db.insert(profile).values(defaultProfile).returning();
        return newProfile;
      }
      
      return profiles[0];
    } catch (error) {
      console.error('Error getting profile:', error);
      throw error;
    }
  }

  async updateProfile(profileData: Partial<Profile>): Promise<Profile> {
    try {
      // Get current profile to ensure it exists
      const currentProfile = await this.getProfile();
      
      const [updatedProfile] = await db
        .update(profile)
        .set(profileData)
        .where(eq(profile.id, currentProfile.id))
        .returning();
        
      return updatedProfile;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  // Quest Groups
  async getAllQuestGroups(): Promise<QuestGroup[]> {
    try {
      return await db.select().from(questGroups).orderBy(questGroups.createdAt);
    } catch (error) {
      console.error('Error getting all quest groups:', error);
      throw error;
    }
  }

  async getQuestGroup(id: string): Promise<QuestGroup | undefined> {
    try {
      const [questGroup] = await db.select().from(questGroups).where(eq(questGroups.id, id));
      return questGroup;
    } catch (error) {
      console.error('Error getting quest group:', error);
      throw error;
    }
  }

  async createQuestGroup(group: InsertQuestGroup): Promise<QuestGroup> {
    try {
      const [newGroup] = await db.insert(questGroups).values(group).returning();
      return newGroup;
    } catch (error) {
      console.error('Error creating quest group:', error);
      throw error;
    }
  }

  async updateQuestGroup(id: string, group: Partial<QuestGroup>): Promise<QuestGroup | undefined> {
    try {
      const [updatedGroup] = await db
        .update(questGroups)
        .set(group)
        .where(eq(questGroups.id, id))
        .returning();
      return updatedGroup;
    } catch (error) {
      console.error('Error updating quest group:', error);
      throw error;
    }
  }

  async deleteQuestGroup(id: string): Promise<boolean> {
    try {
      // Get all quest IDs in this group first
      const groupQuests = await db
        .select({ id: quests.id })
        .from(quests)
        .where(eq(quests.groupId, id));
      
      // Delete quest progress for all quests in this group first
      for (const quest of groupQuests) {
        await db.delete(questProgress).where(eq(questProgress.questId, quest.id));
      }
      
      // Then delete all quests in this group
      await db.delete(quests).where(eq(quests.groupId, id));
      
      // Finally delete the quest group
      const result = await db.delete(questGroups).where(eq(questGroups.id, id));
      return true; // If no error thrown, deletion was successful
    } catch (error) {
      console.error('Error deleting quest group:', error);
      throw error;
    }
  }

  // Quests
  async getQuestsByGroupId(groupId: string): Promise<Quest[]> {
    try {
      return await db
        .select()
        .from(quests)
        .where(eq(quests.groupId, groupId))
        .orderBy(quests.createdAt);
    } catch (error) {
      console.error('Error getting quests by group ID:', error);
      throw error;
    }
  }

  async getAllQuests(): Promise<Quest[]> {
    try {
      return await db.select().from(quests).orderBy(quests.createdAt);
    } catch (error) {
      console.error('Error getting all quests:', error);
      throw error;
    }
  }

  async getQuest(id: string): Promise<Quest | undefined> {
    try {
      const [quest] = await db.select().from(quests).where(eq(quests.id, id));
      return quest;
    } catch (error) {
      console.error('Error getting quest:', error);
      throw error;
    }
  }

  async createQuest(quest: InsertQuest): Promise<Quest> {
    try {
      const [newQuest] = await db.insert(quests).values(quest).returning();
      return newQuest;
    } catch (error) {
      console.error('Error creating quest:', error);
      throw error;
    }
  }

  async updateQuest(id: string, quest: Partial<Quest>): Promise<Quest | undefined> {
    try {
      const [updatedQuest] = await db
        .update(quests)
        .set(quest)
        .where(eq(quests.id, id))
        .returning();
      return updatedQuest;
    } catch (error) {
      console.error('Error updating quest:', error);
      throw error;
    }
  }

  async deleteQuest(id: string): Promise<boolean> {
    try {
      // First check if quest exists
      const existingQuest = await db.select().from(quests).where(eq(quests.id, id)).limit(1);
      if (existingQuest.length === 0) {
        return false; // Quest not found
      }
      
      // Delete quest progress for this quest first
      await db.delete(questProgress).where(eq(questProgress.questId, id));
      
      // Delete the quest
      await db.delete(quests).where(eq(quests.id, id));
      return true; // Successfully deleted
    } catch (error) {
      console.error('Error deleting quest:', error);
      throw error;
    }
  }

  // Quest Progress
  async getAllQuestProgress(): Promise<QuestProgress[]> {
    try {
      return await db.select().from(questProgress).orderBy(questProgress.createdAt);
    } catch (error) {
      console.error('Error getting all quest progress:', error);
      throw error;
    }
  }

  async getQuestProgress(questId: string): Promise<QuestProgress | undefined> {
    try {
      const [progress] = await db
        .select()
        .from(questProgress)
        .where(eq(questProgress.questId, questId));
      return progress;
    } catch (error) {
      console.error('Error getting quest progress:', error);
      throw error;
    }
  }

  async completeQuest(questId: string): Promise<QuestProgress> {
    try {
      // Get quest details first to validate it exists and get rewards
      const quest = await this.getQuest(questId);
      if (!quest) {
        throw new Error('Quest not found');
      }

      // Use database transaction for atomic quest completion
      return await db.transaction(async (tx) => {
        // Single atomic upsert operation using INSERT...ON CONFLICT
        // This handles both first-time completion and idempotent repeat calls
        const completionTimestamp = new Date();
        const [progressResult] = await tx
          .insert(questProgress)
          .values({
            questId,
            progress: 1,
            completed: true,
            completedAt: completionTimestamp
          })
          .onConflictDoUpdate({
            target: questProgress.questId,
            set: {
              // Only update if not already completed (CASE WHEN logic)
              progress: sql`CASE WHEN ${questProgress.completed} = false THEN ${questProgress.progress} + 1 ELSE ${questProgress.progress} END`,
              completed: sql`CASE WHEN ${questProgress.completed} = false THEN true ELSE ${questProgress.completed} END`,
              completedAt: sql`CASE WHEN ${questProgress.completed} = false THEN EXCLUDED.completed_at ELSE ${questProgress.completedAt} END`
            }
          })
          .returning({
            id: questProgress.id,
            questId: questProgress.questId,
            progress: questProgress.progress,
            completed: questProgress.completed,
            completedAt: questProgress.completedAt,
            createdAt: questProgress.createdAt,
            isArchived: questProgress.isArchived,
            archivedAt: questProgress.archivedAt,
            archiveReason: questProgress.archiveReason,
            canUndo: questProgress.canUndo,
            // Use a clever technique to detect if this operation changed the completion status
            // If completedAt matches our timestamp, it means we just completed it
            wasJustCompleted: sql<boolean>`${questProgress.completedAt} = ${completionTimestamp.toISOString()}::timestamp`.as('was_just_completed')
          });

        // Award XP and attribute points only if quest completion status actually changed
        if (progressResult.completed && progressResult.wasJustCompleted) {
          // Calculate level from XP (800 XP per level)
          const currentProfile = await tx.select().from(profile).limit(1);
          if (currentProfile.length > 0) {
            const currentXP = currentProfile[0].xp || 0;
            const newXP = currentXP + (quest.xpReward || 0);
            const currentLevel = Math.floor(currentXP / 800) + 1;
            const newLevel = Math.floor(newXP / 800) + 1;
            const levelIncrease = newLevel - currentLevel;
            
            // Update profile with new XP, level, cumulative XP, and available points
            const currentCumulativeXP = currentProfile[0].cumulativeXp || 0;
            const newCumulativeXP = currentCumulativeXP + (quest.xpReward || 0);
            
            const updates: any = {
              xp: sql`${profile.xp} + ${quest.xpReward || 0}`,
              level: newLevel,
              cumulativeXp: newCumulativeXP  // Fix: Update cumulative XP on quest completion
            };
            
            // Award attribute points if specified
            if (quest.attributePointReward && quest.attributePointReward > 0) {
              if (quest.targetAttribute) {
                // Whitelist allowed attributes to prevent SQL injection
                const allowedAttributes = ['physique', 'mental', 'success', 'social', 'skills'];
                if (!allowedAttributes.includes(quest.targetAttribute)) {
                  throw new Error(`Invalid target attribute: ${quest.targetAttribute}`);
                }
                
                // Award to specific attribute safely
                const currentAttributes = currentProfile[0].attributes || {};
                const attributeValue = (currentAttributes as any)[quest.targetAttribute] || 0;
                const newAttributeValue = Math.min(100, attributeValue + quest.attributePointReward);
                
                // Update attributes object safely without raw SQL
                const updatedAttributes = {
                  ...currentAttributes,
                  [quest.targetAttribute]: newAttributeValue
                };
                updates.attributes = updatedAttributes;
              } else {
                // Award as available points
                updates.availablePoints = sql`${profile.availablePoints} + ${quest.attributePointReward}`;
              }
            }
            
            // Award additional available points for level ups (1 per level)
            if (levelIncrease > 0) {
              const additionalPoints = updates.availablePoints 
                ? sql`${updates.availablePoints} + ${levelIncrease}`
                : sql`${profile.availablePoints} + ${levelIncrease}`;
              updates.availablePoints = additionalPoints;
            }
            
            await tx.update(profile).set(updates);
          }
        }

        return progressResult;
      });
    } catch (error) {
      console.error('Error completing quest:', error);
      throw error;
    }
  }

  async cancelQuestCompletion(questId: string): Promise<QuestProgress> {
    try {
      // Get quest details first to validate it exists and get rewards to rollback
      const quest = await this.getQuest(questId);
      if (!quest) {
        throw new Error('Quest not found');
      }

      // Check if quest is actually completed
      const existingProgress = await this.getQuestProgress(questId);
      if (!existingProgress || !existingProgress.completed) {
        throw new Error('Quest not completed');
      }

      // Use database transaction for atomic quest cancellation rollback
      return await db.transaction(async (tx) => {
        // Reset quest progress to incomplete
        const [progressResult] = await tx
          .update(questProgress)
          .set({
            progress: 0,
            completed: false,
            completedAt: null
          })
          .where(eq(questProgress.questId, questId))
          .returning();

        // Rollback profile XP and attribute points
        const currentProfile = await tx.select().from(profile).limit(1);
        if (currentProfile.length > 0) {
          const currentXP = currentProfile[0].xp || 0;
          const newXP = Math.max(0, currentXP - (quest.xpReward || 0));
          const currentLevel = Math.floor(currentXP / 800) + 1;
          const newLevel = Math.floor(newXP / 800) + 1;
          const levelDecrease = currentLevel - newLevel;
          
          // Update profile with reduced XP and level
          const updates: any = {
            xp: Math.max(0, newXP),
            level: newLevel
          };
          
          // Rollback attribute points if they were awarded
          if (quest.attributePointReward && quest.attributePointReward > 0) {
            if (quest.targetAttribute) {
              // Rollback from specific attribute
              const currentAttributes = currentProfile[0].attributes || {};
              const attributeValue = (currentAttributes as any)[quest.targetAttribute] || 0;
              const newAttributeValue = Math.max(0, attributeValue - quest.attributePointReward);
              
              updates.attributes = sql`jsonb_set(${profile.attributes}, '{${quest.targetAttribute}}', '${newAttributeValue}'::jsonb)`;
            } else {
              // Rollback from available points
              updates.availablePoints = sql`${profile.availablePoints} - ${quest.attributePointReward}`;
            }
          }
          
          // Rollback additional available points that were awarded for level ups
          if (levelDecrease > 0) {
            const pointsToRemove = updates.availablePoints 
              ? sql`${updates.availablePoints} - ${levelDecrease}`
              : sql`${profile.availablePoints} - ${levelDecrease}`;
            updates.availablePoints = sql`GREATEST(0, ${pointsToRemove})`; // Ensure never goes below 0
          }
          
          await tx.update(profile).set(updates);
        }

        return progressResult;
      });
    } catch (error) {
      console.error('Error cancelling quest completion:', error);
      throw error;
    }
  }

  // Notes
  async getAllNotes(): Promise<Note[]> {
    try {
      return await db.select().from(notes).orderBy(notes.createdAt);
    } catch (error) {
      console.error('Error getting all notes:', error);
      throw error;
    }
  }

  async getNote(id: string): Promise<Note | undefined> {
    try {
      const [note] = await db.select().from(notes).where(eq(notes.id, id));
      return note;
    } catch (error) {
      console.error('Error getting note:', error);
      throw error;
    }
  }

  async createNote(note: InsertNote): Promise<Note> {
    try {
      const [newNote] = await db.insert(notes).values(note).returning();
      return newNote;
    } catch (error) {
      console.error('Error creating note:', error);
      throw error;
    }
  }

  async updateNote(id: string, note: Partial<Note>): Promise<Note | undefined> {
    try {
      const [updatedNote] = await db
        .update(notes)
        .set({
          ...note,
          updatedAt: new Date()
        })
        .where(eq(notes.id, id))
        .returning();
      return updatedNote;
    } catch (error) {
      console.error('Error updating note:', error);
      throw error;
    }
  }

  async deleteNote(id: string): Promise<boolean> {
    try {
      // First check if note exists
      const existingNote = await db.select().from(notes).where(eq(notes.id, id)).limit(1);
      if (existingNote.length === 0) {
        return false; // Note not found
      }
      
      // Delete the note
      await db.delete(notes).where(eq(notes.id, id));
      return true; // Successfully deleted
    } catch (error) {
      console.error('Error deleting note:', error);
      throw error;
    }
  }

  // System Settings
  async getSystemSettings(): Promise<SystemSettings> {
    try {
      const settings = await db.select().from(systemSettings).limit(1);
      
      if (settings.length === 0) {
        // Create default system settings if none exist
        const defaultSettings: InsertSystemSettings = {
          maxXp: 10000,
          maxAttributePoints: 100,
          questResetInterval: 24
        };
        
        const [newSettings] = await db.insert(systemSettings).values(defaultSettings).returning();
        return newSettings;
      }
      
      return settings[0];
    } catch (error) {
      console.error('Error getting system settings:', error);
      throw error;
    }
  }

  async updateSystemSettings(settings: Partial<SystemSettings>): Promise<SystemSettings> {
    try {
      // Get current settings to ensure they exist
      const currentSettings = await this.getSystemSettings();
      
      const [updatedSettings] = await db
        .update(systemSettings)
        .set({
          ...settings,
          updatedAt: new Date()
        })
        .where(eq(systemSettings.id, currentSettings.id))
        .returning();
        
      return updatedSettings;
    } catch (error) {
      console.error('Error updating system settings:', error);
      throw error;
    }
  }

  async archiveQuest(questId: string, reason: string): Promise<QuestProgress> {
    try {
      const existingProgress = await this.getQuestProgress(questId);
      if (!existingProgress) {
        throw new Error('Quest progress not found');
      }

      const [archivedProgress] = await db
        .update(questProgress)
        .set({
          isArchived: true,
          archivedAt: new Date(),
          archiveReason: reason,
          canUndo: true
        })
        .where(eq(questProgress.questId, questId))
        .returning();

      return archivedProgress;
    } catch (error) {
      console.error('Error archiving quest:', error);
      throw error;
    }
  }

  async restoreQuestFromArchive(questId: string): Promise<QuestProgress> {
    try {
      const [restoredProgress] = await db
        .update(questProgress)
        .set({
          isArchived: false,
          archivedAt: null,
          archiveReason: null,
          canUndo: true
        })
        .where(eq(questProgress.questId, questId))
        .returning();

      if (!restoredProgress) {
        throw new Error('Quest progress not found');
      }

      return restoredProgress;
    } catch (error) {
      console.error('Error restoring quest from archive:', error);
      throw error;
    }
  }

  async deleteArchivedQuest(questId: string): Promise<boolean> {
    try {
      // Only allow deletion of archived quests
      const existingProgress = await this.getQuestProgress(questId);
      if (!existingProgress?.isArchived) {
        throw new Error('Quest not archived');
      }

      const result = await db
        .delete(questProgress)
        .where(eq(questProgress.questId, questId));
        
      return true; // If no error thrown, deletion was successful
    } catch (error) {
      console.error('Error deleting archived quest:', error);
      throw error;
    }
  }

  async undoQuestCompletion(questId: string): Promise<QuestProgress> {
    try {
      // Get quest details first to validate it exists and get rewards to rollback
      const quest = await this.getQuest(questId);
      if (!quest) {
        throw new Error('Quest not found');
      }

      // Check if quest is actually completed (works for both active and archived quests)
      const existingProgress = await this.getQuestProgress(questId);
      if (!existingProgress || !existingProgress.completed) {
        throw new Error('Quest not completed');
      }

      // Check if quest can be undone
      if (!existingProgress.canUndo) {
        throw new Error('Quest undo not allowed');
      }

      // Use database transaction for atomic quest completion rollback
      return await db.transaction(async (tx) => {
        // Reset quest progress to incomplete and remove from archive
        const [progressResult] = await tx
          .update(questProgress)
          .set({
            progress: 0,
            completed: false,
            completedAt: null,
            isArchived: false,
            archivedAt: null,
            archiveReason: null
          })
          .where(eq(questProgress.questId, questId))
          .returning();

        // Rollback profile XP from both current XP and cumulative XP (same as completeQuest but reverse)
        const currentProfile = await tx.select().from(profile).limit(1);
        if (currentProfile.length > 0) {
          const currentXP = currentProfile[0].xp || 0;
          const currentCumulativeXP = currentProfile[0].cumulativeXp || 0;
          const newXP = Math.max(0, currentXP - (quest.xpReward || 0));
          const newCumulativeXP = Math.max(0, currentCumulativeXP - (quest.xpReward || 0));
          
          // Calculate level decrease from XP reduction (800 XP per level)
          const currentLevel = Math.floor(currentXP / 800) + 1;
          const newLevel = Math.floor(newXP / 800) + 1;
          const levelDecrease = currentLevel - newLevel;
          
          // Update profile with reduced XP, level, and cumulative XP
          const updates: any = {
            xp: newXP,
            level: newLevel,
            cumulativeXp: newCumulativeXP
          };
          
          // Rollback attribute points if they were awarded
          if (quest.attributePointReward && quest.attributePointReward > 0) {
            if (quest.targetAttribute) {
              // Whitelist allowed attributes to prevent SQL injection
              const allowedAttributes = ['physique', 'mental', 'success', 'social', 'skills'];
              if (!allowedAttributes.includes(quest.targetAttribute)) {
                throw new Error(`Invalid target attribute: ${quest.targetAttribute}`);
              }
              
              // Rollback from specific attribute safely
              const currentAttributes = currentProfile[0].attributes || {};
              const attributeValue = (currentAttributes as any)[quest.targetAttribute] || 0;
              const newAttributeValue = Math.max(0, attributeValue - quest.attributePointReward);
              
              // Update attributes object safely without raw SQL
              const updatedAttributes = {
                ...currentAttributes,
                [quest.targetAttribute]: newAttributeValue
              };
              updates.attributes = updatedAttributes;
            } else {
              // Rollback from available points
              const currentAvailable = currentProfile[0].availablePoints || 0;
              updates.availablePoints = Math.max(0, currentAvailable - quest.attributePointReward);
            }
          }
          
          // Rollback additional available points that were awarded for level ups (same as cancelQuestCompletion)
          if (levelDecrease > 0) {
            const currentAvailable = currentProfile[0].availablePoints || 0;
            const pointsToRemove = (updates.availablePoints !== undefined ? updates.availablePoints : currentAvailable) - levelDecrease;
            updates.availablePoints = Math.max(0, pointsToRemove);
          }
          
          await tx.update(profile).set(updates);
        }

        return progressResult;
      });
    } catch (error) {
      console.error('Error undoing quest completion:', error);
      throw error;
    }
  }

  // Expired Quests Management
  async getExpiredQuests(): Promise<Quest[]> {
    try {
      const now = new Date();
      const expiredQuests = await db
        .select()
        .from(quests)
        .where(sql`${quests.deadline} IS NOT NULL AND ${quests.deadline} < NOW() AND ${quests.isActive} = true`);
      
      return expiredQuests;
    } catch (error) {
      console.error('Error getting expired quests:', error);
      throw error;
    }
  }

  async handleExpiredQuest(questId: string): Promise<void> {
    try {
      const quest = await this.getQuest(questId);
      if (!quest || !quest.deadline) {
        return; // Quest doesn't exist or has no deadline
      }

      // Skip app-side time check - let DB-side NOW() handle expiration logic consistently

      // Use transaction for atomic operation
      await db.transaction(async (tx) => {
        // Check if quest is already completed or archived
        const existingProgress = await tx
          .select()
          .from(questProgress)
          .where(eq(questProgress.questId, questId))
          .limit(1);

        // Only process if quest is not completed
        if (existingProgress.length === 0 || !existingProgress[0].completed) {
          // Apply penalty XP if penalty is configured (penaltyXP > 0 means penalty is enabled)
          if (quest.enablePenalty !== false && quest.penaltyXP && quest.penaltyXP > 0) {
            const currentProfile = await tx.select().from(profile).limit(1);
            if (currentProfile.length > 0) {
              const currentXP = currentProfile[0].xp || 0;
              const currentCumulativeXP = currentProfile[0].cumulativeXp || 0;
              const newXP = Math.max(0, currentXP - quest.penaltyXP);
              const newCumulativeXP = Math.max(0, currentCumulativeXP - quest.penaltyXP);
              
              // Recalculate level from new XP (800 XP per level)
              const newLevel = Math.floor(newXP / 800) + 1;

              await tx.update(profile).set({
                xp: newXP,
                level: newLevel,
                cumulativeXp: newCumulativeXP
              });
            }
          }

          // Archive the expired quest
          await tx
            .insert(questProgress)
            .values({
              questId: questId,
              progress: 0,
              completed: false,
              completedAt: null,
              isArchived: true,
              archivedAt: sql`NOW()`,
              archiveReason: `Quest expired at ${quest.deadline}${quest.penaltyXP && quest.penaltyXP > 0 ? ` (${quest.penaltyXP} XP penalty applied)` : ''}`
            })
            .onConflictDoUpdate({
              target: questProgress.questId,
              set: {
                isArchived: true,
                archivedAt: sql`NOW()`,
                archiveReason: sql`EXCLUDED.archive_reason`
              }
            });
        }

        // Deactivate the quest so it doesn't appear in active quest lists
        await tx
          .update(quests)
          .set({ isActive: false })
          .where(eq(quests.id, questId));
      });

      console.log(`Processed expired quest: ${quest.title} (ID: ${questId})`);
    } catch (error) {
      console.error(`Error handling expired quest ${questId}:`, error);
      throw error;
    }
  }

  async checkAndProcessExpiredQuests(): Promise<number> {
    try {
      const expiredQuests = await this.getExpiredQuests();
      let processedCount = 0;

      for (const quest of expiredQuests) {
        try {
          await this.handleExpiredQuest(quest.id);
          processedCount++;
        } catch (error) {
          console.error(`Failed to process expired quest ${quest.id}:`, error);
          // Continue processing other quests even if one fails
        }
      }

      if (processedCount > 0) {
        console.log(`Processed ${processedCount} expired quest(s)`);
      }

      return processedCount;
    } catch (error) {
      console.error('Error checking and processing expired quests:', error);
      throw error;
    }
  }

  // Recurring Quests Management
  async checkAndProcessRecurringQuests(): Promise<number> {
    try {
      const recurringQuests = await this.getRecurringQuests();
      let processedCount = 0;

      for (const quest of recurringQuests) {
        try {
          const shouldReset = await this.shouldResetRecurringQuest(quest);
          if (shouldReset) {
            await this.resetRecurringQuest(quest.id);
            processedCount++;
          }
        } catch (error) {
          console.error(`Failed to process recurring quest ${quest.id}:`, error);
          // Continue processing other quests even if one fails
        }
      }

      if (processedCount > 0) {
        console.log(`Processed ${processedCount} recurring quest(s) at ${new Date().toISOString()}`);
      }

      return processedCount;
    } catch (error) {
      console.error('Error checking and processing recurring quests:', error);
      throw error;
    }
  }

  async getRecurringQuests(): Promise<Quest[]> {
    try {
      return await db
        .select()
        .from(quests)
        .where(sql`${quests.enableRecurring} = true AND ${quests.isActive} = true`);
    } catch (error) {
      console.error('Error getting recurring quests:', error);
      throw error;
    }
  }

  private async shouldResetRecurringQuest(quest: Quest): Promise<boolean> {
    try {
      const progress = await this.getQuestProgress(quest.id);
      if (!progress || !progress.completedAt) {
        return false; // Not completed yet, no need to reset
      }

      const now = new Date();
      const completedAt = new Date(progress.completedAt);
      
      // Convert to Moscow timezone (UTC+3)
      const mskOffset = 3 * 60 * 60 * 1000; // 3 hours in milliseconds
      const nowMSK = new Date(now.getTime() + mskOffset);
      const completedAtMSK = new Date(completedAt.getTime() + mskOffset);

      switch (quest.repetitionFrequency) {
        case 'daily':
          // Reset if it's a new day in MSK and past 00:00 MSK
          const todayMSK = new Date(nowMSK.getFullYear(), nowMSK.getMonth(), nowMSK.getDate());
          const completedDateMSK = new Date(completedAtMSK.getFullYear(), completedAtMSK.getMonth(), completedAtMSK.getDate());
          return todayMSK.getTime() > completedDateMSK.getTime();

        case 'weekly':
          // Reset if current week start (Monday 00:00 MSK) is after completion week start
          const startOfCurrentWeekMSK = this.getStartOfWeekMSK(nowMSK);
          const startOfCompletedWeekMSK = this.getStartOfWeekMSK(completedAtMSK);
          return startOfCurrentWeekMSK.getTime() > startOfCompletedWeekMSK.getTime();

        case 'monthly':
          // Reset if it's a new month
          const nowMonth = nowMSK.getMonth();
          const nowYear = nowMSK.getFullYear();
          const completedMonth = completedAtMSK.getMonth();
          const completedYear = completedAtMSK.getFullYear();
          return (nowYear > completedYear) || (nowYear === completedYear && nowMonth > completedMonth);

        default:
          return false;
      }
    } catch (error) {
      console.error('Error checking if recurring quest should reset:', error);
      return false;
    }
  }

  private async resetRecurringQuest(questId: string): Promise<void> {
    try {
      await db
        .update(questProgress)
        .set({
          progress: 0,
          completed: false,
          completedAt: null
        })
        .where(eq(questProgress.questId, questId));
      
      console.log(`Reset recurring quest ${questId}`);
    } catch (error) {
      console.error(`Error resetting recurring quest ${questId}:`, error);
      throw error;
    }
  }

  private getStartOfWeekMSK(date: Date): Date {
    // Get start of week (Monday 00:00 MSK) for given date
    const day = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const daysToSubtract = day === 0 ? 6 : day - 1; // Convert Sunday (0) to 6, others to day-1
    
    const startOfWeek = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    startOfWeek.setDate(startOfWeek.getDate() - daysToSubtract);
    startOfWeek.setHours(0, 0, 0, 0);
    
    return startOfWeek;
  }
}

export const storage = new DatabaseStorage();