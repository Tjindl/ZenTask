import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    TextInput,
    Alert,
    ActivityIndicator,
    RefreshControl,
    Animated,
    ScrollView,
    Dimensions,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { tasksAPI, Task, TaskStats } from '../services/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import AddTaskModal from '../components/AddTaskModal';

const { width } = Dimensions.get('window');

const PRIORITY_COLORS = {
    urgent: { gradient: ['#ff4757', '#ff6348'], icon: 'flash', bg: '#ffe5e8' },
    high: { gradient: ['#ff6b6b', '#ee5a6f'], icon: 'alert-circle', bg: '#ffe9ec' },
    medium: { gradient: ['#ffa502', '#ff7f50'], icon: 'warning', bg: '#fff3e0' },
    low: { gradient: ['#48dbfb', '#0abde3'], icon: 'information-circle', bg: '#e3f2fd' },
};

const CATEGORY_ICONS: Record<string, string> = {
    Work: 'briefcase',
    Personal: 'person',
    Shopping: 'cart',
    Health: 'fitness',
    Learning: 'school',
};

export default function TasksScreen() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [stats, setStats] = useState<TaskStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [filterPriority, setFilterPriority] = useState<string | null>(null);
    const [filterCategory, setFilterCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showCompleted, setShowCompleted] = useState(false);
    const { user, logout } = useAuth();

    useEffect(() => {
        loadData();
    }, [filterPriority, filterCategory, searchQuery, showCompleted]);

    const loadData = async () => {
        try {
            const [tasksData, statsData] = await Promise.all([
                tasksAPI.getTasks({
                    priority: filterPriority || undefined,
                    category: filterCategory || undefined,
                    search: searchQuery || undefined,
                    completed: showCompleted ? undefined : false,
                    sortBy: 'priority',
                    sortOrder: 'desc',
                }),
                tasksAPI.getStats(),
            ]);
            setTasks(tasksData);
            setStats(statsData);
        } catch (error) {
            Alert.alert('Error', 'Failed to load tasks');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadData();
    }, [filterPriority, filterCategory, searchQuery, showCompleted]);

    const handleToggleTask = async (task: Task) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        try {
            const updated = await tasksAPI.updateTask(task._id, { completed: !task.completed });
            setTasks(tasks.map((t) => (t._id === task._id ? updated : t)));
            loadData(); // Refresh stats
        } catch (error) {
            Alert.alert('Error', 'Failed to update task');
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await tasksAPI.deleteTask(taskId);
                        setTasks(tasks.filter((t) => t._id !== taskId));
                        loadData(); // Refresh stats
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    } catch (error) {
                        Alert.alert('Error', 'Failed to delete task');
                    }
                },
            },
        ]);
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
        ]);
    };

    const getDueDateColor = (dueDate?: string) => {
        if (!dueDate) return '#999';
        const due = new Date(dueDate);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (due < today) return '#ff4757'; // Overdue
        if (due.toDateString() === today.toDateString()) return '#ffa502'; // Today
        return '#48dbfb'; // Future
    };

    const formatDueDate = (dueDate?: string) => {
        if (!dueDate) return null;
        const due = new Date(dueDate);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (due < today) return 'Overdue';
        if (due.toDateString() === today.toDateString()) return 'Today';

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        if (due.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

        return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const renderTask = ({ item, index }: { item: Task; index: number }) => {
        const priorityConfig = PRIORITY_COLORS[item.priority];
        const completedSubtasks = item.subtasks?.filter(s => s.completed).length || 0;
        const totalSubtasks = item.subtasks?.length || 0;
        const hasSubtasks = totalSubtasks > 0;

        return (
            <Animated.View style={[styles.taskCard, { opacity: item.completed ? 0.6 : 1 }]}>
                <LinearGradient
                    colors={item.completed ? ['#f8f9fa', '#e9ecef'] : ['#ffffff', '#ffffff']}
                    style={styles.taskCardGradient}
                >
                    {/* Priority Indicator */}
                    <View style={[styles.priorityIndicator, { backgroundColor: priorityConfig.gradient[0] }]} />

                    <View style={styles.taskContent}>
                        <TouchableOpacity
                            style={styles.taskMain}
                            onPress={() => handleToggleTask(item)}
                            activeOpacity={0.7}
                        >
                            {/* Checkbox */}
                            <LinearGradient
                                colors={item.completed ? priorityConfig.gradient : ['#fff', '#fff']}
                                style={[
                                    styles.checkbox,
                                    !item.completed && { borderColor: priorityConfig.gradient[0], borderWidth: 2 }
                                ]}
                            >
                                {item.completed && <Ionicons name="checkmark" size={20} color="#fff" />}
                            </LinearGradient>

                            <View style={styles.taskInfo}>
                                {/* Title */}
                                <Text style={[styles.taskTitle, item.completed && styles.taskTitleCompleted]}>
                                    {item.title}
                                </Text>

                                {/* Description */}
                                {item.description && (
                                    <Text style={styles.taskDescription} numberOfLines={2}>
                                        {item.description}
                                    </Text>
                                )}

                                {/* Meta Info */}
                                <View style={styles.taskMeta}>
                                    {/* Category */}
                                    <View style={[styles.categoryBadge, { backgroundColor: priorityConfig.bg }]}>
                                        <Ionicons
                                            name={CATEGORY_ICONS[item.category] as any}
                                            size={12}
                                            color={priorityConfig.gradient[0]}
                                        />
                                        <Text style={[styles.categoryText, { color: priorityConfig.gradient[0] }]}>
                                            {item.category}
                                        </Text>
                                    </View>

                                    {/* Due Date */}
                                    {item.dueDate && (
                                        <View style={styles.dueDateBadge}>
                                            <Ionicons name="calendar-outline" size={12} color={getDueDateColor(item.dueDate)} />
                                            <Text style={[styles.dueDateText, { color: getDueDateColor(item.dueDate) }]}>
                                                {formatDueDate(item.dueDate)}
                                            </Text>
                                        </View>
                                    )}

                                    {/* Subtasks Progress */}
                                    {hasSubtasks && (
                                        <View style={styles.subtasksBadge}>
                                            <Ionicons name="list-outline" size={12} color="#667eea" />
                                            <Text style={styles.subtasksText}>
                                                {completedSubtasks}/{totalSubtasks}
                                            </Text>
                                        </View>
                                    )}
                                </View>

                                {/* Tags */}
                                {item.tags && item.tags.length > 0 && (
                                    <View style={styles.tagsContainer}>
                                        {item.tags.slice(0, 3).map((tag, idx) => (
                                            <View key={idx} style={styles.tag}>
                                                <Text style={styles.tagText}>#{tag}</Text>
                                            </View>
                                        ))}
                                        {item.tags.length > 3 && (
                                            <Text style={styles.moreTagsText}>+{item.tags.length - 3}</Text>
                                        )}
                                    </View>
                                )}
                            </View>
                        </TouchableOpacity>

                        {/* Delete Button */}
                        <TouchableOpacity
                            onPress={() => handleDeleteTask(item._id)}
                            style={styles.deleteButton}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="trash-outline" size={20} color="#ff4757" />
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </Animated.View>
        );
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#667eea" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header with Gradient */}
            <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.greeting}>Hello, {user?.name}! 👋</Text>
                        <Text style={styles.subtitle}>Let's make today productive</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Ionicons name="log-out-outline" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Stats Cards */}
                {stats && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.statsScroll}
                    >
                        <View style={styles.statCard}>
                            <Text style={styles.statNumber}>{stats.total}</Text>
                            <Text style={styles.statLabel}>Total</Text>
                        </View>
                        <View style={styles.statCard}>
                            <Text style={[styles.statNumber, { color: '#4cd137' }]}>{stats.completed}</Text>
                            <Text style={styles.statLabel}>Completed</Text>
                        </View>
                        <View style={styles.statCard}>
                            <Text style={[styles.statNumber, { color: '#ffa502' }]}>{stats.pending}</Text>
                            <Text style={styles.statLabel}>Pending</Text>
                        </View>
                        {stats.overdue > 0 && (
                            <View style={styles.statCard}>
                                <Text style={[styles.statNumber, { color: '#ff4757' }]}>{stats.overdue}</Text>
                                <Text style={styles.statLabel}>Overdue</Text>
                            </View>
                        )}
                        {stats.dueToday > 0 && (
                            <View style={styles.statCard}>
                                <Text style={[styles.statNumber, { color: '#ffa502' }]}>{stats.dueToday}</Text>
                                <Text style={styles.statLabel}>Due Today</Text>
                            </View>
                        )}
                    </ScrollView>
                )}

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search tasks..."
                        placeholderTextColor="#999"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color="#999" />
                        </TouchableOpacity>
                    )}
                </View>
            </LinearGradient>

            {/* Filters */}
            <View style={styles.filtersContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <TouchableOpacity
                        style={[styles.filterChip, showCompleted && styles.filterChipActive]}
                        onPress={() => setShowCompleted(!showCompleted)}
                    >
                        <Ionicons
                            name={showCompleted ? "eye-off" : "eye"}
                            size={16}
                            color={showCompleted ? "#fff" : "#667eea"}
                        />
                        <Text style={[styles.filterChipText, showCompleted && styles.filterChipTextActive]}>
                            {showCompleted ? 'All' : 'Active'}
                        </Text>
                    </TouchableOpacity>

                    {Object.keys(PRIORITY_COLORS).map((priority) => (
                        <TouchableOpacity
                            key={priority}
                            style={[
                                styles.filterChip,
                                filterPriority === priority && styles.filterChipActive,
                                filterPriority === priority && {
                                    backgroundColor: PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS].gradient[0]
                                }
                            ]}
                            onPress={() => setFilterPriority(filterPriority === priority ? null : priority)}
                        >
                            <Text style={[
                                styles.filterChipText,
                                filterPriority === priority && styles.filterChipTextActive
                            ]}>
                                {priority.charAt(0).toUpperCase() + priority.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Tasks List */}
            <FlatList
                data={tasks}
                renderItem={renderTask}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#667eea" />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.emptyIconContainer}
                        >
                            <Ionicons name="checkmark-done-outline" size={64} color="#fff" />
                        </LinearGradient>
                        <Text style={styles.emptyText}>
                            {searchQuery || filterPriority || filterCategory
                                ? 'No tasks match your filters'
                                : showCompleted
                                    ? 'No tasks yet!'
                                    : 'All caught up! 🎉'}
                        </Text>
                        <Text style={styles.emptySubtext}>
                            {searchQuery || filterPriority || filterCategory
                                ? 'Try adjusting your filters'
                                : 'Create a new task to get started'}
                        </Text>
                    </View>
                }
            />

            {/* Floating Add Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setShowAddModal(true);
                }}
                activeOpacity={0.8}
            >
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.fabGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <Ionicons name="add" size={28} color="#fff" />
                </LinearGradient>
            </TouchableOpacity>

            {/* Add Task Modal */}
            <AddTaskModal
                visible={showAddModal}
                onClose={() => setShowAddModal(false)}
                onTaskCreated={(task) => {
                    setTasks([task, ...tasks]);
                    loadData(); // Refresh stats
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.9)',
        marginTop: 4,
    },
    logoutButton: {
        padding: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
    },
    statsScroll: {
        marginBottom: 20,
    },
    statCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 16,
        padding: 16,
        marginRight: 12,
        minWidth: 100,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    statLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.9)',
        marginTop: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    },
    filtersContainer: {
        paddingVertical: 16,
        paddingHorizontal: 20,
        backgroundColor: '#fff',
    },
    filterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        marginRight: 8,
        gap: 6,
    },
    filterChipActive: {
        backgroundColor: '#667eea',
    },
    filterChipText: {
        fontSize: 14,
        color: '#667eea',
        fontWeight: '600',
    },
    filterChipTextActive: {
        color: '#fff',
    },
    listContent: {
        padding: 20,
        paddingBottom: 100,
    },
    taskCard: {
        marginBottom: 16,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    taskCardGradient: {
        flexDirection: 'row',
    },
    priorityIndicator: {
        width: 4,
    },
    taskContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    taskMain: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    checkbox: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    taskInfo: {
        flex: 1,
    },
    taskTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    taskTitleCompleted: {
        textDecorationLine: 'line-through',
        color: '#999',
    },
    taskDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
        lineHeight: 20,
    },
    taskMeta: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 8,
    },
    categoryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
    },
    dueDateBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dueDateText: {
        fontSize: 12,
        fontWeight: '600',
    },
    subtasksBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    subtasksText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#667eea',
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    tag: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    tagText: {
        fontSize: 11,
        color: '#667eea',
        fontWeight: '600',
    },
    moreTagsText: {
        fontSize: 11,
        color: '#999',
        alignSelf: 'center',
    },
    deleteButton: {
        padding: 8,
        marginLeft: 8,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyIconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    emptyText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        borderRadius: 30,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    fabGradient: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
