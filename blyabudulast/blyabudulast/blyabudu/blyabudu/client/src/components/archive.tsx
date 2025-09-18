import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { QuestGroup, Quest, QuestProgress } from "@shared/schema";
import { 
  Calendar, Target, Star, Trophy, Zap, Heart, Shield, Brain, 
  Rocket, Gem, Flame, Compass, Trash2, Undo, CheckCircle 
} from "lucide-react";

const ICON_MAP = {
  calendar: Calendar,
  target: Target,
  star: Star,
  trophy: Trophy,
  zap: Zap,
  heart: Heart,
  shield: Shield,
  brain: Brain,
  rocket: Rocket,
  gem: Gem,
  flame: Flame,
  compass: Compass,
};

export function Archive() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: questGroups = [] } = useQuery<QuestGroup[]>({
    queryKey: ["/api/quest-groups"],
  });

  const { data: quests = [] } = useQuery<Quest[]>({
    queryKey: ["/api/quests"],
  });

  const { data: questProgress = [] } = useQuery<QuestProgress[]>({
    queryKey: ["/api/quest-progress"],
  });

  // Archive completed quest mutation
  const archiveQuestMutation = useMutation({
    mutationFn: async (questId: string) => {
      const response = await apiRequest("POST", `/api/quests/${questId}/archive`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quest-progress"] });
      toast({
        title: "Quest Archived",
        description: "Quest has been moved to archive.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to archive quest",
        variant: "destructive",
      });
    },
  });

  // Delete archived quest permanently
  const deleteArchivedQuestMutation = useMutation({
    mutationFn: async (questId: string) => {
      const response = await apiRequest("DELETE", `/api/quests/${questId}/archive`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quest-progress"] });
      toast({
        title: "Quest Deleted",
        description: "Quest has been permanently deleted from archive.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete archived quest",
        variant: "destructive",
      });
    },
  });

  // Undo quest completion (return to active)
  const undoQuestMutation = useMutation({
    mutationFn: async (questId: string) => {
      const response = await apiRequest("POST", `/api/quests/${questId}/undo`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quest-progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Quest Completion Undone",
        description: "Quest returned to active status and XP deducted from cumulative total.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to undo quest completion",
        variant: "destructive",
      });
    },
  });

  const getQuestsByGroup = (groupId: string) => {
    return quests.filter(quest => quest.groupId === groupId);
  };

  const getQuestProgress = (questId: string) => {
    return questProgress.find(qp => qp.questId === questId);
  };

  const getCompletedQuests = () => {
    return questProgress.filter(qp => qp.completed && !qp.isArchived);
  };

  const getArchivedQuests = () => {
    return questProgress.filter(qp => qp.isArchived);
  };

  const handleArchiveQuest = (questId: string) => {
    archiveQuestMutation.mutate(questId);
  };

  const handleDeleteArchivedQuest = (questId: string, questTitle: string) => {
    if (confirm(`Are you sure you want to permanently delete "${questTitle}"? This action cannot be undone.`)) {
      deleteArchivedQuestMutation.mutate(questId);
    }
  };

  const handleUndoQuest = (questId: string, questTitle: string) => {
    if (confirm(`Are you sure you want to undo completion of "${questTitle}"? XP will be deducted from your cumulative total.`)) {
      undoQuestMutation.mutate(questId);
    }
  };

  const completedQuests = getCompletedQuests();
  const archivedQuests = getArchivedQuests();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 via-purple-600/20 to-indigo-500/20 rounded-3xl blur-2xl" />
        <div className="relative bg-gradient-to-br from-slate-900/90 via-slate-800/90 to-slate-900/90 dark:from-slate-950/90 dark:via-slate-900/90 dark:to-slate-950/90 border border-slate-700/50 dark:border-slate-600/50 rounded-3xl p-8 backdrop-blur-xl shadow-2xl shadow-black/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl blur-lg opacity-75" />
                <div className="relative w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl border border-white/10">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-violet-200 to-white bg-clip-text text-transparent">
                  Quest Archive
                </h2>
                <p className="text-sm text-slate-300 dark:text-slate-400 font-medium">Manage your completed and archived quests</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400 dark:text-slate-500 mb-2 font-medium uppercase tracking-wider">Quest Summary</div>
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50" />
                  <span className="font-semibold text-emerald-400">
                    {completedQuests.length} completed
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-slate-400 rounded-full shadow-lg shadow-slate-400/50" />
                  <span className="font-semibold text-slate-300">
                    {archivedQuests.length} archived
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Completed Quests (Ready to Archive) */}
      {completedQuests.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border border-emerald-500/30 dark:border-emerald-400/30 shadow-2xl shadow-emerald-500/20 backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-emerald-900/10 to-slate-900/80 dark:from-slate-950/80 dark:via-emerald-950/20 dark:to-slate-950/80">
            <CardHeader className="bg-gradient-to-br from-emerald-900/40 via-emerald-800/30 to-slate-900/40 dark:from-emerald-950/60 dark:via-emerald-900/40 dark:to-slate-950/60 border-b border-emerald-500/30 dark:border-emerald-400/30">
              <CardTitle className="flex items-center space-x-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl blur-lg opacity-75" />
                  <div className="relative w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-xl border border-white/20">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <span className="text-xl font-bold bg-gradient-to-r from-emerald-300 via-green-200 to-emerald-300 bg-clip-text text-transparent">
                    Completed Quests
                  </span>
                  <p className="text-xs text-emerald-400 dark:text-emerald-300 font-semibold mt-1 uppercase tracking-wider">
                    Ready for archival
                  </p>
                </div>
              </CardTitle>
              <p className="text-sm text-emerald-300 dark:text-emerald-200 font-medium">
                These quests are completed but not yet archived. You can archive them or undo their completion.
              </p>
            </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {completedQuests.map((progress) => {
                const quest = quests.find(q => q.id === progress.questId);
                const group = quest ? questGroups.find(g => g.id === quest.groupId) : null;
                const IconComponent = group ? ICON_MAP[group.icon as keyof typeof ICON_MAP] || Calendar : Calendar;

                if (!quest || !group) return null;

                return (
                  <div
                    key={progress.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-900/30 via-slate-800/50 to-emerald-900/30 dark:from-emerald-950/40 dark:via-slate-900/50 dark:to-emerald-950/40 border border-emerald-500/30 dark:border-emerald-400/30 rounded-xl backdrop-blur-sm shadow-lg shadow-emerald-500/10"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500/20 to-green-600/20 dark:from-emerald-400/20 dark:to-green-500/20 rounded-xl flex items-center justify-center border border-emerald-400/30 shadow-lg">
                        <IconComponent className="w-5 h-5 text-emerald-400 dark:text-emerald-300" />
                      </div>
                      <div>
                        <p className="font-medium">{quest.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {group.name} • Completed {progress.completedAt ? new Date(progress.completedAt).toLocaleDateString() : 'recently'}
                        </p>
                        <p className="text-xs text-emerald-400 dark:text-emerald-300 font-semibold">
                          +{quest.xpReward} XP • +{quest.attributePointReward} attribute points
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleArchiveQuest(quest.id)}
                        disabled={archiveQuestMutation.isPending}
                        className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-800 dark:hover:bg-blue-950/20"
                      >
                        Archive
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUndoQuest(quest.id, quest.title)}
                        disabled={undoQuestMutation.isPending}
                        className="text-orange-600 border-orange-200 hover:bg-orange-50 dark:text-orange-400 dark:border-orange-800 dark:hover:bg-orange-950/20"
                      >
                        <Undo className="w-3 h-3 mr-1" />
                        Undo
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        </motion.div>
      )}

      {/* Archived Quests */}
      {archivedQuests.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border border-slate-500/30 dark:border-slate-400/30 shadow-2xl shadow-slate-500/20 backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/40 to-slate-900/80 dark:from-slate-950/80 dark:via-slate-900/40 dark:to-slate-950/80">
            <CardHeader className="bg-gradient-to-br from-slate-900/60 via-slate-800/40 to-slate-900/60 dark:from-slate-950/80 dark:via-slate-900/60 dark:to-slate-950/80 border-b border-slate-500/30 dark:border-slate-400/30">
              <CardTitle className="flex items-center space-x-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-500 to-gray-600 rounded-2xl blur-lg opacity-75" />
                  <div className="relative w-12 h-12 bg-gradient-to-br from-slate-500 to-gray-600 rounded-2xl flex items-center justify-center shadow-xl border border-white/20">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <span className="text-xl font-bold bg-gradient-to-r from-slate-300 via-gray-200 to-slate-300 bg-clip-text text-transparent">
                    Archived Quests
                  </span>
                  <p className="text-xs text-slate-400 dark:text-slate-300 font-semibold mt-1 uppercase tracking-wider">
                    Permanently stored
                  </p>
                </div>
              </CardTitle>
              <p className="text-sm text-slate-300 dark:text-slate-200 font-medium">
                These quests are archived. You can permanently delete them or undo their completion.
              </p>
            </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {archivedQuests.map((progress) => {
                const quest = quests.find(q => q.id === progress.questId);
                const group = quest ? questGroups.find(g => g.id === quest.groupId) : null;
                const IconComponent = group ? ICON_MAP[group.icon as keyof typeof ICON_MAP] || Calendar : Calendar;

                if (!quest || !group) return null;

                return (
                  <div
                    key={progress.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-800/40 via-slate-700/30 to-slate-800/40 dark:from-slate-900/60 dark:via-slate-800/40 dark:to-slate-900/60 border border-slate-500/30 dark:border-slate-400/30 rounded-xl backdrop-blur-sm shadow-lg shadow-slate-500/10"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-slate-600/20 to-gray-700/20 dark:from-slate-500/20 dark:to-gray-600/20 rounded-xl flex items-center justify-center border border-slate-400/30 shadow-lg">
                        <IconComponent className="w-5 h-5 text-slate-400 dark:text-slate-300" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200 dark:text-slate-100">{quest.title}</p>
                        <p className="text-sm text-slate-400 dark:text-slate-300">
                          {group.name} • Archived {progress.archivedAt ? new Date(progress.archivedAt).toLocaleDateString() : 'recently'}
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-300 font-semibold">
                          +{quest.xpReward} XP • +{quest.attributePointReward} attribute points
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUndoQuest(quest.id, quest.title)}
                        disabled={undoQuestMutation.isPending}
                        className="text-orange-600 border-orange-200 hover:bg-orange-50 dark:text-orange-400 dark:border-orange-800 dark:hover:bg-orange-950/20"
                      >
                        <Undo className="w-3 h-3 mr-1" />
                        Undo
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteArchivedQuest(quest.id, quest.title)}
                        disabled={deleteArchivedQuestMutation.isPending}
                        className="text-destructive border-destructive/20 hover:bg-destructive/10"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        </motion.div>
      )}

      {/* Empty State */}
      {completedQuests.length === 0 && archivedQuests.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="border border-dashed border-slate-500/50 dark:border-slate-400/50 shadow-2xl shadow-slate-500/20 backdrop-blur-xl bg-gradient-to-br from-slate-900/60 via-slate-800/40 to-slate-900/60 dark:from-slate-950/60 dark:via-slate-900/40 dark:to-slate-950/60">
            <CardContent className="text-center py-20">
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500/30 via-purple-600/30 to-indigo-500/30 rounded-full blur-3xl" />
                <div className="relative w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-700 dark:to-slate-800 rounded-3xl mx-auto flex items-center justify-center shadow-2xl border border-slate-600/50 dark:border-slate-500/50">
                  <Calendar className="w-12 h-12 text-slate-400 dark:text-slate-300" />
                </div>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-white via-slate-200 to-white bg-clip-text text-transparent mb-4">
                Your Quest Archive is Empty
              </h3>
              <p className="text-slate-300 dark:text-slate-200 max-w-md mx-auto leading-relaxed font-medium">
                Complete some quests to unlock your achievement history. Your completed quests will appear here for review and management.
              </p>
              <div className="mt-8 flex items-center justify-center space-x-3 text-sm text-slate-400 dark:text-slate-300">
                <div className="w-2 h-2 bg-gradient-to-r from-violet-500 to-purple-600 rounded-full"></div>
                <Trophy className="w-5 h-5" />
                <span className="font-semibold">Start completing quests to build your legacy</span>
                <div className="w-2 h-2 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full"></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}