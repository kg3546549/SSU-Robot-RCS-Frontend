import React, { useCallback, useEffect, useRef } from 'react';
import {
  Box,
  Heading,
  useColorModeValue,
  HStack,
  Button,
  Icon,
} from '@chakra-ui/react';
import { FiRefreshCw } from 'react-icons/fi';
import ControlPanel from './ControlPanel';
import { useRobotArm } from '../../hooks/useRobotArm';

interface RobotArmControlProps {
  robotId: string;
  isOnline: boolean;
  onSendCommand: (joints: number[], runTime: number) => void;
  onRefresh?: () => void;
  currentAngles?: number[];
  onAnglesReceived?: (angles: number[]) => void;
}

const RobotArmControl: React.FC<RobotArmControlProps> = ({
  robotId,
  isOnline,
  onSendCommand,
  onRefresh,
  currentAngles,
}) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const { joints, speed, updateJoint, updateSpeed, updateAllJoints, resetToDefault } = useRobotArm();
  const isInitializedRef = useRef(false);

  // 처음 연결 시에만 현재 각도로 초기화 (이후에는 사용자 입력 우선)
  useEffect(() => {
    if (currentAngles && currentAngles.length === 6 && !isInitializedRef.current) {
      updateAllJoints(currentAngles as [number, number, number, number, number, number]);
      isInitializedRef.current = true;
    }
  }, [currentAngles, updateAllJoints]);

  // 연결이 끊어지면 초기화 플래그 리셋
  useEffect(() => {
    if (!isOnline) {
      isInitializedRef.current = false;
    }
  }, [isOnline]);

  // 실시간 제어: 각도 변경 시 자동 전송
  const handleJointChange = useCallback((index: number, angle: number) => {
    if (!isOnline) return;

    // 상태 업데이트 후 업데이트된 값으로 명령 전송
    updateJoint(index, angle, (newJoints) => {
      onSendCommand(newJoints, speed);
    });
  }, [isOnline, speed, updateJoint, onSendCommand]);

  // 초기화: 로봇에도 초기화 명령 전송
  const handleReset = useCallback(() => {
    if (!isOnline) return;

    resetToDefault();
    // 초기화된 값을 로봇에 전송
    const DEFAULT_JOINTS = [90, 145, 0, 45, 90, 30];
    const DEFAULT_SPEED = 1000;
    onSendCommand(DEFAULT_JOINTS, DEFAULT_SPEED);
  }, [isOnline, resetToDefault, onSendCommand]);

  return (
    <Box
      bg={cardBg}
      p={6}
      borderRadius="lg"
      shadow="sm"
      opacity={isOnline ? 1 : 0.5}
      position="relative"
    >
      <HStack justify="space-between" mb={4}>
        <Heading size="md">
          🦾 로봇팔 제어
        </Heading>
        {onRefresh && (
          <Button
            size="sm"
            leftIcon={<Icon as={FiRefreshCw as any} />}
            onClick={onRefresh}
            isDisabled={!isOnline}
            colorScheme="blue"
            variant="outline"
          >
            상태 새로고침
          </Button>
        )}
      </HStack>

      {/* 컨트롤 패널 */}
      <Box maxW="600px" mx="auto">
        <ControlPanel
          joints={joints}
          speed={speed}
          onJointChange={handleJointChange}
          onSpeedChange={updateSpeed}
          onReset={handleReset}
          disabled={!isOnline}
        />
      </Box>

      {/* Offline overlay */}
      {!isOnline && (
        <Box
          position="absolute"
          top="0"
          left="0"
          right="0"
          bottom="0"
          bg="blackAlpha.100"
          borderRadius="lg"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Heading size="md" color="gray.500">
            로봇을 먼저 연결하세요
          </Heading>
        </Box>
      )}
    </Box>
  );
};

export default RobotArmControl;
